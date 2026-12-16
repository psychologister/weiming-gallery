using System;
using System.Drawing;
using System.IO;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace Yanyuan;

internal sealed class GameWindow : Form
{
    // This stable, local-only origin keeps photos and progress across EXE upgrades.
    private const string Game = "https://yanyuan.invalid/walk.html";
    private readonly WebView2 view = new() { Dock = DockStyle.Fill, AllowExternalDrop = false };
    private readonly bool check;
    private bool closing;
    private Rectangle restored;
    private FormWindowState previousState;

    [STAThread]
    private static int Main(string[] args)
    {
        ApplicationConfiguration.Initialize();
        bool check = Array.IndexOf(args, "--check") >= 0;
        using var game = new GameWindow(check);
        Application.Run(game);
        return game.Result;
    }

    private int Result { get; set; } = 1;

    private GameWindow(bool check)
    {
        this.check = check;
        Text = "燕园漫游";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        BackColor = view.DefaultBackgroundColor = Color.FromArgb(16, 44, 42);
        StartPosition = FormStartPosition.CenterScreen;
        var area = Screen.FromPoint(Cursor.Position).WorkingArea;
        var unit = Math.Min(100, Math.Min(area.Width * 9 / 160, (area.Height - 50) / 10));
        ClientSize = new Size(16 * unit, 9 * unit);
        MinimumSize = new Size(600, 360);
        if (check) { ShowInTaskbar = false; Opacity = 0; }
        Controls.Add(view);
    }

    protected override async void OnShown(EventArgs e)
    {
        base.OnShown(e);
        try
        {
            var profile = check
                ? Path.Combine(Path.GetTempPath(), "YanyuanCheck", "Profile")
                : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                               "YanyuanWalk", "Profile");
            var env = await CoreWebView2Environment.CreateAsync(userDataFolder: profile);
            if (IsDisposed) return;
            var options = env.CreateCoreWebView2ControllerOptions();
            options.IsInPrivateModeEnabled = check;
            await view.EnsureCoreWebView2Async(env, options);
            if (IsDisposed) return;
            var web = view.CoreWebView2;
            web.Settings.AreDefaultContextMenusEnabled = false;
            web.Settings.IsZoomControlEnabled = false;
            web.Settings.IsStatusBarEnabled = false;
            web.Settings.AreBrowserAcceleratorKeysEnabled = false;
            web.Settings.IsSwipeNavigationEnabled = false;
            web.NewWindowRequested += (_, request) => request.Handled = true;
            web.NavigationStarting += (_, nav) => nav.Cancel = nav.Uri != Game;
            web.AddWebResourceRequestedFilter("*", CoreWebView2WebResourceContext.All,
                CoreWebView2WebResourceRequestSourceKinds.All);
            web.WebResourceRequested += (_, request) =>
            {
                // WebView2 reads the embedded single-file game directly, with no local server.
                request.Response = request.Request.Uri == Game
                    ? env.CreateWebResourceResponse(typeof(GameWindow).Assembly.GetManifestResourceStream("walk.html"),
                        200, "OK", "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store")
                    : env.CreateWebResourceResponse(null, 404, "Not Found", "");
            };
            web.ContainsFullScreenElementChanged += (_, _) => FullScreen(web.ContainsFullScreenElement);
            web.NavigationCompleted += (_, nav) =>
            {
                if (!nav.IsSuccess && !closing) Fail("读取内置游戏失败。请重新打开燕园漫游。");
            };
            web.Navigate(Game);
            view.Focus();
            if (check) await CheckGame(web);
            Result = 0;
        }
        catch (WebView2RuntimeNotFoundException)
        {
            Fail("需要 Microsoft Edge WebView2 运行时。请安装后再试，或双击同版本的离线 HTML。");
        }
        catch (Exception error)
        {
            Fail("游戏未能启动。\n" + error.Message);
        }
        finally
        {
            if (check && !IsDisposed) Close();
        }
    }

    private void Fail(string message)
    {
        Result = 1;
        if (IsDisposed || check) return;
        MessageBox.Show(this, message, Text, MessageBoxButtons.OK, MessageBoxIcon.Warning);
        Close();
    }

    private void FullScreen(bool enabled)
    {
        if (enabled)
        {
            var screen = Screen.FromControl(this);
            previousState = WindowState;
            restored = WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = screen.Bounds;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            Bounds = restored;
            WindowState = previousState;
        }
        view.Focus();
    }

    protected override async void OnFormClosing(FormClosingEventArgs e)
    {
        base.OnFormClosing(e);
        if (closing || check || e.Cancel || e.CloseReason != CloseReason.UserClosing ||
            view.CoreWebView2 is not { } web) return;
        e.Cancel = true;
        closing = true;
        try
        {
            // Closing a native window may dispose the view before pagehide runs.
            await web.ExecuteScriptAsync("window.dispatchEvent(new PageTransitionEvent('pagehide'))")
                .WaitAsync(TimeSpan.FromMilliseconds(750));
        }
        catch (Exception) { /* The game also autosaves while walking. */ }
        if (!IsDisposed) BeginInvoke(Close);
    }

    // A packaging smoke test with a disposable profile, separate from the player's album.
    private static async Task CheckGame(CoreWebView2 web)
    {
        async Task Until(string expression)
        {
            for (int i = 0; i < 120; i++)
            {
                await Task.Delay(100);
                if (await web.ExecuteScriptAsync(expression) == "true") return;
            }
            throw new TimeoutException(expression);
        }
        await Until("document.title==='燕园漫游' && document.querySelector('#load p')?.textContent===document.title && document.querySelector('#load')?.hidden && document.querySelector('#lake').getContext('2d').getImageData(640,360,1,1).data[3]===255");
        await web.ExecuteScriptAsync("window.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit8'}))");
        await Until("document.querySelector('#place')?.textContent==='柳岸归舟'");
        await Until("JSON.parse(localStorage.getItem('lake-warm-ten-v1'))?.memories.length===10");
        var photo = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
        web.DownloadStarting += (_, request) =>
        {
            request.Handled = true;
            request.Cancel = true;
            photo.TrySetResult(Path.GetFileName(request.ResultFilePath));
        };
        await web.ExecuteScriptAsync("document.querySelector('#photo').click()");
        var name = await photo.Task.WaitAsync(TimeSpan.FromSeconds(6));
        if (!name.StartsWith("燕园漫游-柳岸归舟-") || !name.EndsWith(".png"))
            throw new InvalidDataException(name);
    }
}
