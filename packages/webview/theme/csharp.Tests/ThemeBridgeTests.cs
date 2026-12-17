using System.Collections.Generic;
using NUnit.Framework;
using Reope.Design.Wpf;

namespace Reope.Design.WebView.Tests
{
    [TestFixture, SingleThreaded]
    public class ThemeBridgeTests
    {
        static KeyValuePair<string, string> Theme(string name) => new KeyValuePair<string, string>("$theme", "{\"theme\":\"" + name + "\"}");

        [SetUp]
        public void Reset() => ReopeTheme.Set(ReopeThemeKind.Light);

        [TearDown]
        public void Restore() => ReopeTheme.Set(ReopeThemeKind.Light);

        [Test]
        public void sets_query_before_navigation()
        {
            ReopeTheme.Set(ReopeThemeKind.Dark);
            var view = new FakeView();
            using (new ThemeBridge(view))
                Assert.That(view.Query["theme"], Is.EqualTo("dark"));
        }

        [Test]
        public void sends_on_change()
        {
            var view = new FakeView();
            using (new ThemeBridge(view))
            {
                ReopeTheme.Set(ReopeThemeKind.Dark);
                Assert.That(view.Sent, Is.EqualTo(new[] { Theme("dark") }));
                // A rebuilt pane reads Query again, so it must follow the change too.
                Assert.That(view.Query["theme"], Is.EqualTo("dark"));
            }
        }

        [Test]
        public void sends_on_every_initialized()
        {
            var view = new FakeView();
            using (new ThemeBridge(view))
            {
                view.Load();
                view.Load();
                Assert.That(view.Sent, Is.EqualTo(new[] { Theme("light"), Theme("light") }));
            }
        }

        [Test]
        public void change_before_initialized_is_sent_on_initialized()
        {
            var view = new FakeView();
            using (new ThemeBridge(view))
            {
                ReopeTheme.Set(ReopeThemeKind.Dark);
                view.Sent.Clear();
                view.Load();
                Assert.That(view.Sent, Is.EqualTo(new[] { Theme("dark") }));
            }
        }

        [Test]
        public void dispose_unsubscribes()
        {
            var view = new FakeView();
            new ThemeBridge(view).Dispose();
            ReopeTheme.Set(ReopeThemeKind.Dark);
            view.Load();
            Assert.That(view.Sent, Is.Empty);
            Assert.That(view.Query["theme"], Is.EqualTo("light"));
        }
    }
}
