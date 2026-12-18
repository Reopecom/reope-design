using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Windows;
using System.Windows.Automation.Peers;
using System.Windows.Automation.Provider;
using System.Windows.Controls;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Threading;
using NUnit.Framework;

namespace Reope.Design.Wpf.Tests
{
    [TestFixture, Apartment(ApartmentState.STA), SingleThreaded]
    public class HelpTests
    {
        const string Does = "Checks that doors in fire rated walls have a rating.";
        const string Changes = "Changes nothing until you press Set ratings.";
        static readonly Uri Docs = new Uri("https://docs.example.com/door-ratings#set-ratings");

        readonly List<Window> windows = new List<Window>();

        [TearDown]
        public void CloseWindows()
        {
            foreach (var w in windows) w.Close();
            windows.Clear();
        }

        // A real, shown window, so keys go through WPF's input pipeline (IsCancel, F1 to Help) as they do for a user.
        Window Show(UIElement content)
        {
            var w = new Window { Content = content, Width = 480, Height = 360, Left = -20000, Top = -20000, WindowStartupLocation = WindowStartupLocation.Manual, ShowInTaskbar = false };
            w.ApplyReopeTheme();
            windows.Add(w);
            w.Show();
            w.Activate();
            Pump();
            return w;
        }

        static void Pump() => Dispatcher.CurrentDispatcher.Invoke(() => { }, DispatcherPriority.ContextIdle);

        static void Press(Key key)
        {
            var target = (Visual)Keyboard.FocusedElement;
            Assert.That(target, Is.Not.Null, "something has keyboard focus");
            InputManager.Current.ProcessInput(new KeyEventArgs(Keyboard.PrimaryDevice, PresentationSource.FromVisual(target), 0, key) { RoutedEvent = Keyboard.PreviewKeyDownEvent });
            Pump();
        }

        static void Invoke(Button b)
        {
            ((IInvokeProvider)new ButtonAutomationPeer(b).GetPattern(PatternInterface.Invoke)).Invoke();
            Pump();
        }

        static IEnumerable<T> Find<T>(DependencyObject root) where T : DependencyObject
        {
            foreach (var child in LogicalTreeHelper.GetChildren(root).OfType<DependencyObject>())
            {
                if (child is T t) yield return t;
                foreach (var d in Find<T>(child)) yield return d;
            }
        }

        static Button Named(DependencyObject root, string name) =>
            Find<Button>(root).Single(b => (b.Content as string ?? System.Windows.Automation.AutomationProperties.GetName(b)) == name);

        // A tool as an app builds it: the title bar with Help, a field, and the drawer over the content.
        static (DockPanel Root, TextBox Field, HelpDrawer Drawer) Tool()
        {
            var bar = new ContentControl { Content = "Door ratings" };
            bar.SetResourceReference(FrameworkElement.StyleProperty, ReopeStyles.TitleBar);
            DockPanel.SetDock(bar, Dock.Top);
            var field = new TextBox { Text = "D-" };
            var drawer = new HelpDrawer { Does = Does, Changes = Changes, DocsUrl = Docs };
            var body = new Grid();
            body.Children.Add(new StackPanel { Children = { field } });
            body.Children.Add(drawer);
            var root = new DockPanel { Children = { bar, body } };
            return (root, field, drawer);
        }

        [Test]
        public void banner_got_it_raises_dismiss()
        {
            var banner = new FirstRunBanner { IsOpen = true, Does = Does, Changes = Changes };
            var dismissed = 0;
            banner.Dismissed += (s, e) => dismissed++;
            Show(banner);
            Assert.That(banner.IsVisible);
            Assert.That(Find<TextBlock>(banner).Select(t => t.Text), Is.SupersetOf(new[] { Does, Changes }));
            Invoke(Named(banner, "Got it"));
            Assert.That(dismissed, Is.EqualTo(1));
            Assert.That(banner.IsOpen, Is.False);
            Assert.That(banner.Visibility, Is.EqualTo(Visibility.Collapsed));
        }

        [Test]
        public void banner_hidden_when_not_first_run()
        {
            var banner = new FirstRunBanner { Does = Does, Changes = Changes };
            Show(banner);
            Assert.That(banner.IsOpen, Is.False);
            Assert.That(banner.Visibility, Is.EqualTo(Visibility.Collapsed));
            banner.IsOpen = true;
            Assert.That(banner.Visibility, Is.EqualTo(Visibility.Visible));
        }

        [Test]
        public void help_button_and_f1_open_the_same_drawer()
        {
            var tool = Tool();
            var w = Show(tool.Root);
            Assert.That(tool.Drawer.IsVisible, Is.False);
            tool.Field.Focus();
            Press(Key.F1);
            Assert.That(tool.Drawer.IsOpen && tool.Drawer.IsVisible, "F1 opens the drawer");
            Invoke(Named(tool.Drawer, "Close help"));
            Assert.That(tool.Drawer.IsVisible, Is.False);
            var bar = Find<ContentControl>(tool.Root).First();
            Invoke((Button)bar.Template.FindName("PART_Help", bar));
            Assert.That(tool.Drawer.IsOpen && tool.Drawer.IsVisible, "Help opens the drawer");
            Assert.That(w.IsVisible, "never a second window");
        }

        [Test]
        public void escape_closes_drawer_not_dialog()
        {
            var tool = Tool();
            var cancelled = 0;
            var cancel = new Button { Content = "Cancel", IsCancel = true };
            cancel.Click += (s, e) => cancelled++;
            DockPanel.SetDock(cancel, Dock.Bottom);
            tool.Root.Children.Insert(0, cancel);
            Show(tool.Root);
            tool.Field.Focus();
            Assert.That(Keyboard.FocusedElement, Is.SameAs(tool.Field));
            Press(Key.F1);
            Assert.That(tool.Drawer.IsKeyboardFocusWithin, "focus moves into the drawer");
            Press(Key.Escape);
            Assert.That(tool.Drawer.IsOpen, Is.False);
            Assert.That(cancelled, Is.EqualTo(0), "the dialog's Cancel did not run");
            Assert.That(Keyboard.FocusedElement, Is.SameAs(tool.Field), "focus goes back to where it was");
            // Control: with the drawer closed, the same Escape reaches the dialog's Cancel.
            Press(Key.Escape);
            Assert.That(cancelled, Is.EqualTo(1));
        }

        [Test]
        public void drawer_links_to_the_given_docs_url()
        {
            var drawer = new HelpDrawer { IsOpen = true, Does = Does, Changes = Changes, DocsUrl = Docs };
            Show(drawer);
            var link = Find<Hyperlink>(drawer).Single();
            Assert.That(link.NavigateUri, Is.EqualTo(Docs));
            Assert.That(Find<TextBlock>(drawer).Select(t => t.Text), Is.SupersetOf(new[] { Does, Changes }));
        }
    }
}
