using NUnit.Framework;
using Reope.Design.Wpf;
using WarmBench.Contracts;

namespace Reope.Design.WebView.WarmBench
{
    [TestFixture]
    public class ThemeBridgeWarmTests : RevitTestBase
    {
        [SetUp]
        public void Reset() => ReopeTheme.Set(ReopeThemeKind.Light);

        [TearDown]
        public void Restore() => ReopeTheme.Set(ReopeThemeKind.Light);

        [Test]
        public void first_paint_is_dark_in_dark_revit()
        {
            ReopeTheme.Set(ReopeThemeKind.Dark);
            using (var host = new WebViewHost("new"))
            {
                host.Until(WebViewHost.Loaded);
                var dark = Reope.Design.ReopeTokens.Dark.Surface;
                // data-theme too: an OS in dark mode would give the dark surface even with no theme from Revit.
                Assert.That(host.Eval("seen.loadTheme"), Is.EqualTo("\"dark\""));
                Assert.That(host.Eval("seen.loadSurface"), Is.EqualTo($"\"#{dark.R:x2}{dark.G:x2}{dark.B:x2}\""));
            }
        }

        [Test]
        public void follows_revit_theme_change()
        {
            using (var host = new WebViewHost("new"))
            {
                host.Until(WebViewHost.Loaded);
                ReopeTheme.Set(ReopeThemeKind.Dark);
                host.Until("document.documentElement.dataset.theme === 'dark'");
                ReopeTheme.Set(ReopeThemeKind.Light);
                host.Until("document.documentElement.dataset.theme === 'light'");
            }
        }

        [Test]
        public void undocked_pane_keeps_theme()
        {
            using (var host = new WebViewHost("new"))
            {
                host.Until(WebViewHost.Loaded);
                host.Undock();
                ReopeTheme.Set(ReopeThemeKind.Dark);
                host.Dock();
                host.Until(WebViewHost.Loaded);
                Assert.That(host.Eval("seen.loadTheme"), Is.EqualTo("\"dark\""), "the rebuilt page loaded in the old theme");
                ReopeTheme.Set(ReopeThemeKind.Light);
                host.Until("document.documentElement.dataset.theme === 'light'");
            }
        }

        [Test]
        public void old_page_ignores_theme_message()
        {
            using (var host = new WebViewHost("old"))
            {
                // The theme the bridge sends when the page loads, then the change.
                host.Until("!!window.seen && seen.received.includes('$theme {\"theme\":\"light\"}')");
                ReopeTheme.Set(ReopeThemeKind.Dark);
                host.Until("seen.received.includes('$theme {\"theme\":\"dark\"}')");
                Assert.That(host.Eval("seen.errors"), Is.EqualTo("[]"));
                Assert.That(host.Eval("document.documentElement.hasAttribute('data-theme')"), Is.EqualTo("false"));
            }
        }
    }
}
