using System.IO;
using System.Reflection;
using System.Threading;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;
using NUnit.Framework;
using Reope.Design.Gallery;
using Reope.Design.Wpf;
using WarmBench.Contracts;

namespace Reope.Design.Gallery.WarmBench
{
    [TestFixture]
    public class GalleryTests : RevitTestBase
    {
        static readonly string[] Pages = { "Buttons", "Inputs", "Lists and grids", "Progress and messages", "Dialogs", "Title bars", "First run and help" };

        [Test]
        public void every_gallery_page_renders_in_both_themes_and_densities()
        {
            var root = typeof(GalleryTests).Assembly.GetCustomAttributes<AssemblyMetadataAttribute>().First(a => a.Key == "RepoRoot").Value;
            var shots = Path.GetFullPath(Path.Combine(root, "gallery", "shots", "gallery"));
            Directory.CreateDirectory(shots);

            Exception error = null;
            var problems = new List<string>();
            var ui = new Thread(() =>
            {
                Window window = null;
                try
                {
                    window = GalleryWindow.Create();
                    window.Show();
                    var tabs = (TabControl)window.FindName("Pages");
                    Assert.That(tabs.Items.Cast<TabItem>().Select(t => t.Header), Is.EqualTo(Pages));
                    foreach (var theme in new[] { ReopeThemeKind.Light, ReopeThemeKind.Dark })
                        foreach (var density in new[] { ReopeDensity.Comfortable, ReopeDensity.Compact })
                        {
                            ReopeTheme.Set(theme);
                            window.ApplyReopeTheme(density);
                            for (var i = 0; i < Pages.Length; i++)
                            {
                                tabs.SelectedIndex = i;
                                Pump();
                                var name = $"{i + 1}-{Pages[i].ToLowerInvariant().Replace(' ', '-')}-{theme}-{density}".ToLowerInvariant();
                                var content = (FrameworkElement)window.Content;
                                if (Save(content, 96, Path.Combine(shots, name + "-100.png")) < 3) problems.Add(name + ": blank");
                                if (density == ReopeDensity.Comfortable) Save(content, 144, Path.Combine(shots, name + "-150.png"));
                                foreach (var c in Find<FrameworkElement>(content))
                                    if ((c is ButtonBase || c is ComboBox || c is NumberBox || c is Label) && c.IsVisible && c.TemplatedParent == null
                                        && System.Windows.Controls.Primitives.LayoutInformation.GetLayoutClip(c) != null)
                                        problems.Add($"{name}: {c.GetType().Name} is clipped");
                            }
                        }
                }
                catch (Exception ex) { error = ex; }
                finally
                {
                    window?.Close();
                    ReopeTheme.Set(ReopeThemeKind.Light);
                    Dispatcher.CurrentDispatcher.InvokeShutdown();
                }
            });
            ui.SetApartmentState(ApartmentState.STA);
            ui.IsBackground = true;
            ui.Start();
            Assert.That(ui.Join(120000), "gallery run timed out");
            if (error != null) throw new Exception(error.ToString());
            Assert.That(problems, Is.Empty, string.Join("\n", problems));
        }

        static void Pump() => Dispatcher.CurrentDispatcher.Invoke(() => { }, DispatcherPriority.ContextIdle);

        static IEnumerable<T> Find<T>(DependencyObject root) where T : DependencyObject
        {
            for (var i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
            {
                var child = VisualTreeHelper.GetChild(root, i);
                if (child is T t) yield return t;
                foreach (var d in Find<T>(child)) yield return d;
            }
        }

        static int Save(FrameworkElement element, double dpi, string path)
        {
            var w = (int)Math.Ceiling(element.ActualWidth * dpi / 96);
            var h = (int)Math.Ceiling(element.ActualHeight * dpi / 96);
            var bitmap = new RenderTargetBitmap(w, h, dpi, dpi, PixelFormats.Pbgra32);
            bitmap.Render(element);
            var encoder = new PngBitmapEncoder();
            encoder.Frames.Add(BitmapFrame.Create(bitmap));
            using (var file = File.Create(path)) encoder.Save(file);
            var pixels = new int[w * h];
            bitmap.CopyPixels(pixels, w * 4, 0);
            return pixels.Distinct().Take(3).Count();
        }
    }
}
