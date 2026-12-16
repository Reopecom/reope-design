using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Threading;
using System.Windows;
using System.Windows.Threading;
using NUnit.Framework;
using Reope.Design.Gallery;
using Reope.Design.Wpf;
using WarmBench.Contracts;

namespace Reope.Design.Gallery.WarmBench
{
    [TestFixture]
    public class CheckWindowTests : RevitTestBase
    {
        const string Capture = "C:/Users/Simon/.claude/plugins/cache/reope/reope-uicapture/0.1.0/scripts/capture-window.ps1";

        [Test]
        public void check_window_renders_in_both_themes()
        {
            var root = typeof(CheckWindowTests).Assembly.GetCustomAttributes<AssemblyMetadataAttribute>().First(a => a.Key == "RepoRoot").Value;
            var shots = Path.GetFullPath(Path.Combine(root, "gallery", "shots"));
            Directory.CreateDirectory(shots);

            Window window = null;
            Exception error = null;
            var shown = new ManualResetEventSlim();
            // Own UI thread: PrintWindow needs the window to pump while this test waits for the capture.
            var ui = new Thread(() =>
            {
                try
                {
                    window = CheckWindow.Create();
                    window.ContentRendered += (s, e) => shown.Set();
                    window.Closed += (s, e) => Dispatcher.CurrentDispatcher.InvokeShutdown();
                    window.Show();
                    Dispatcher.Run();
                }
                catch (Exception ex) { error = ex; shown.Set(); }
            });
            ui.SetApartmentState(ApartmentState.STA);
            ui.IsBackground = true;
            ui.Start();
            Assert.That(shown.Wait(15000), "window never rendered");
            if (error != null) throw new Exception(error.ToString());
            try
            {
                var font = window.Dispatcher.Invoke(() =>
                {
                    var f = (System.Windows.Media.FontFamily)window.Resources.MergedDictionaries[0]["Reope.FontSans"];
                    new System.Windows.Media.Typeface(f, FontStyles.Normal, FontWeights.Normal, FontStretches.Normal).TryGetGlyphTypeface(out var g);
                    return g == null ? "none" : string.Join(",", g.FamilyNames.Values);
                });
                Assert.That(font, Does.StartWith("Atkinson"), "embedded font did not load");
                foreach (var theme in new[] { ReopeThemeKind.Light, ReopeThemeKind.Dark })
                {
                    ReopeTheme.Set(theme);
                    window.Dispatcher.Invoke(() => { }, DispatcherPriority.ContextIdle);
                    Thread.Sleep(700);
                    var png = Path.Combine(shots, $"check-{theme.ToString().ToLowerInvariant()}.png");
                    File.Delete(png);
                    var p = Process.Start(new ProcessStartInfo("pwsh", $"-NoProfile -File \"{Capture}\" -Title \"^Reope check window$\" -Out \"{png}\"") { UseShellExecute = false, CreateNoWindow = true });
                    Assert.That(p.WaitForExit(30000), "capture timed out");
                    Assert.That(File.Exists(png), $"no capture for {theme}");
                    Assert.That(DistinctColours(png), Is.GreaterThan(2), $"{theme} capture is blank");
                }
            }
            finally
            {
                window.Dispatcher.Invoke(window.Close);
                ReopeTheme.Set(ReopeThemeKind.Light);
            }
        }

        static int DistinctColours(string png)
        {
            using var bmp = new Bitmap(png);
            var seen = new HashSet<int>();
            for (var x = 0; x < bmp.Width; x += 3)
                for (var y = 0; y < bmp.Height; y += 3)
                    seen.Add(bmp.GetPixel(x, y).ToArgb());
            return seen.Count;
        }
    }
}
