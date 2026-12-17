using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Reflection;
using System.Threading;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Data;
using System.Windows.Media;
using System.Windows.Shapes;
using System.Windows.Threading;
using NUnit.Framework;

namespace Reope.Design.Wpf.Tests
{
    [TestFixture, Apartment(ApartmentState.STA), SingleThreaded]
    public class StyleTests
    {
        static Color Of(object brush) => ((SolidColorBrush)brush).Color;

        static ResourceDictionary Resources(ReopeDensity density = ReopeDensity.Comfortable)
        {
            var d = new ResourceDictionary();
            d.MergedDictionaries.Add(ReopeResources.Build(ReopeThemeKind.Light, density, false));
            d.MergedDictionaries.Add(ReopeResources.Controls());
            return d;
        }

        static T Render<T>(T control, ReopeDensity density = ReopeDensity.Comfortable, string style = null) where T : FrameworkElement
        {
            var host = new StackPanel { Width = 200, Height = 100, Resources = Resources(density) };
            if (style != null) control.Style = (Style)host.FindResource(style);
            host.Children.Add(control);
            Layout(host);
            return control;
        }

        static void Layout(FrameworkElement host)
        {
            host.Measure(new Size(400, 300));
            host.Arrange(new Rect(0, 0, 400, 300));
            host.UpdateLayout();
            host.Dispatcher.Invoke(() => { }, DispatcherPriority.Loaded);
        }

        static IEnumerable<T> Find<T>(DependencyObject root) where T : DependencyObject
        {
            for (var i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
            {
                var child = VisualTreeHelper.GetChild(root, i);
                if (child is T t) yield return t;
                foreach (var d in Find<T>(child)) yield return d;
            }
        }

        static void Force(DependencyObject o, System.Type owner, string property)
        {
            var key = (DependencyPropertyKey)owner.GetField(property + "PropertyKey", BindingFlags.NonPublic | BindingFlags.Static).GetValue(null);
            o.SetValue(key, true);
        }

        [Test]
        public void button_uses_surface_raised_and_border_strong()
        {
            var b = Render(new Button { Content = "Go" });
            Assert.That(Of(b.Background), Is.EqualTo(ReopeTokens.Light.SurfaceRaised));
            Assert.That(Of(b.BorderBrush), Is.EqualTo(ReopeTokens.Light.BorderStrong));
        }

        [Test]
        public void primary_button_uses_accent()
        {
            var b = Render(new Button { Content = "Go" }, style: ReopeStyles.ButtonPrimary);
            Assert.That(Of(b.Background), Is.EqualTo(ReopeTokens.Light.Accent));
            Assert.That(Of(b.Foreground), Is.EqualTo(ReopeTokens.Light.OnAccent));
            Assert.That(b.FontWeight, Is.EqualTo(FontWeights.SemiBold));
        }

        [TestCase(ReopeStyles.ButtonPrimary)]
        [TestCase(ReopeStyles.ButtonDanger)]
        public void disabled_primary_button_uses_disabled_colours(string style)
        {
            var b = Render(new Button { Content = "Go", IsEnabled = false }, style: style);
            Assert.That(Of(b.Background), Is.EqualTo(ReopeTokens.Light.DisabledBg));
            Assert.That(Of(b.Foreground), Is.EqualTo(ReopeTokens.Light.TextDisabled));
            Assert.That(Of(b.BorderBrush), Is.EqualTo(ReopeTokens.Light.DisabledBorder));
        }

        [Test]
        public void hover_changes_the_default_background()
        {
            var b = Render(new Button { Content = "Go" });
            Force(b, typeof(UIElement), "IsMouseOver");
            Assert.That(Of(b.Background), Is.EqualTo(ReopeTokens.Light.ControlHover));
        }

        [Test]
        public void local_background_survives_hover_and_press()
        {
            var b = Render(new Button { Content = "Go", Background = Brushes.Red });
            Force(b, typeof(UIElement), "IsMouseOver");
            Force(b, typeof(ButtonBase), "IsPressed");
            b.UpdateLayout();
            Assert.That(b.Background, Is.SameAs(Brushes.Red));
            Assert.That(Find<Border>(b).First().Background, Is.SameAs(Brushes.Red));
        }

        class Failing { public string Value { get { return "x"; } set { throw new System.ArgumentException("no"); } } }

        [Test]
        public void textbox_invalid_uses_border_invalid()
        {
            var t = new TextBox();
            t.SetBinding(TextBox.TextProperty, new Binding("Value") { Source = new Failing(), ValidatesOnExceptions = true, UpdateSourceTrigger = UpdateSourceTrigger.PropertyChanged });
            Render(t);
            t.Text = "y";
            Assert.That(Validation.GetHasError(t));
            Assert.That(Of(t.BorderBrush), Is.EqualTo(ReopeTokens.Light.BorderInvalid));
        }

        [TestCase(typeof(Button))]
        [TestCase(typeof(TextBox))]
        [TestCase(typeof(PasswordBox))]
        [TestCase(typeof(ComboBox))]
        [TestCase(typeof(CheckBox))]
        [TestCase(typeof(RadioButton))]
        public void focus_visual_is_two_px_ink(System.Type type)
        {
            var c = Render((Control)System.Activator.CreateInstance(type));
            var ring = Render(new Control { Style = c.FocusVisualStyle });
            var outline = Find<Rectangle>(ring).Single();
            Assert.That(outline.StrokeThickness, Is.EqualTo(ReopeTokens.Scale.FocusRingWidth));
            Assert.That(Of(outline.Stroke), Is.EqualTo(ReopeTokens.Light.FocusRing));
        }

        [Test]
        public void compact_button_is_24_high()
        {
            Assert.That(Render(new Button { Content = "Go" }, ReopeDensity.Compact).ActualHeight, Is.EqualTo(24));
        }

        [Test]
        public void high_contrast_uses_system_colours()
        {
            var d = ReopeResources.Build(ReopeThemeKind.Light, ReopeDensity.Comfortable, true);
            Assert.That(Of(d["Reope.TextBrush"]), Is.EqualTo(SystemColors.WindowTextColor));
            Assert.That(Of(d["Reope.BorderStrongBrush"]), Is.EqualTo(SystemColors.WindowTextColor));
            Assert.That(Of(d["Reope.FocusRingBrush"]), Is.EqualTo(SystemColors.WindowTextColor));
            Assert.That(Of(d["Reope.TitleBarLineBrush"]), Is.EqualTo(SystemColors.WindowTextColor));
            Assert.That(Of(d["Reope.SurfaceBrush"]), Is.EqualTo(SystemColors.WindowColor));
            Assert.That(Of(d["Reope.OnSelectionBrush"]), Is.EqualTo(SystemColors.HighlightTextColor));
        }

        // Every control with a custom template must actually build it: a bad resource key only fails here.
        [Test]
        public void all_templates_render()
        {
            var tabs = new TabControl();
            tabs.Items.Add(new TabItem { Header = "One", Content = "a" });
            var list = new ListBox();
            list.Items.Add("row");
            list.SelectedIndex = 0;
            var tree = new TreeView();
            tree.Items.Add(new TreeViewItem { Header = "node" });
            var view = new ListView { View = new GridView() };
            ((GridView)view.View).Columns.Add(new GridViewColumn { Header = "Col" });
            view.Items.Add("row");
            var all = new Control[]
            {
                new Button(), new TextBox(), new PasswordBox(), new ComboBox(), new ComboBox { IsEditable = true },
                new CheckBox { IsChecked = true }, new RadioButton { IsChecked = true }, new Label(), list, view, tree, tabs,
                new ProgressBar { Value = 40 }, new ProgressBar { IsIndeterminate = true },
                new ScrollBar { Orientation = Orientation.Vertical, Height = 100 }, new ScrollBar { Orientation = Orientation.Horizontal, Width = 100 },
                new ToolTip { Content = "tip" },
            };
            foreach (var c in all)
            {
                var host = new StackPanel { Resources = Resources() };
                if (c is ToolTip tip) { c.Style = (Style)host.FindResource(typeof(ToolTip)); c.Resources = Resources(); c.ApplyTemplate(); }
                else { host.Children.Add(c); Layout(host); }
                Assert.That(c.Style ?? host.TryFindResource(c.GetType()), Is.Not.Null, c.GetType().Name);
            }
        }

        [TestCase(typeof(Button))]
        [TestCase(typeof(Label))]
        [TestCase(typeof(CheckBox))]
        [TestCase(typeof(RadioButton))]
        public void access_key_underline_follows_windows(System.Type type)
        {
            var c = (ContentControl)System.Activator.CreateInstance(type);
            c.Content = "_Save";
            Render(c);
            Assert.That(Find<AccessText>(c), Is.Not.Empty);
        }

        [Test]
        public void number_box_shows_range()
        {
            var n = Render(new NumberBox { Minimum = 1, Maximum = 1000, Unit = "mm" }, style: ReopeStyles.NumberBox);
            n.Text = "500";
            Assert.That(Validation.GetHasError(n), Is.False);
            n.Text = "1001";
            Assert.That(Validation.GetHasError(n));
            Assert.That(Validation.GetErrors(n)[0].ErrorContent, Is.EqualTo("1 to 1000 mm"));
            n.UpdateLayout();
            Assert.That(Find<TextBlock>(n).Any(t => t.Text == "1 to 1000 mm"), "hint slot shows the range");
            Assert.That(Of(n.BorderBrush), Is.EqualTo(ReopeTokens.Light.BorderInvalid));
            n.Text = "abc";
            Assert.That(Validation.GetHasError(n));
            n.Text = "1";
            Assert.That(Validation.GetHasError(n), Is.False);
        }

        [Test]
        public void number_box_width_capped()
        {
            var n = Render(new NumberBox { Unit = "mm" }, style: ReopeStyles.NumberBox);
            var em = ReopeTokens.Scale.TextSizeMd;
            Assert.That(n.MaxWidth, Is.InRange(em * 0.6 * 8, em * 0.6 * 8 + em * 5));
        }

        class Row { public string Name { get; set; } = "a"; public string From { get; set; } = "x"; }

        [Test]
        public void datagrid_combo_cells_edit_in_place()
        {
            var grid = new DataGrid { AutoGenerateColumns = false, ItemsSource = new[] { new Row() }, EnableRowVirtualization = false, EnableColumnVirtualization = false, Width = 300, Height = 100 };
            grid.Columns.Add(new DataGridTextColumn { Header = "Name", Binding = new Binding("Name") });
            grid.Columns.Add(new DataGridComboBoxColumn { Header = "From", SelectedItemBinding = new Binding("From"), ItemsSource = new[] { "x", "y" } });
            grid.Columns.Add(new DataGridTextColumn { Header = "Fixed", Binding = new Binding("Name"), IsReadOnly = true });
            Render(grid);
            var cells = Find<DataGridCell>(grid).ToArray();
            DataGridCell Cell(string header) => cells.Single(c => Equals(c.Column.Header, header));
            Assert.That(Of(Cell("From").Background), Is.EqualTo(ReopeTokens.Light.InputBg));
            Assert.That(Of(Cell("From").Background), Is.EqualTo(Of(Cell("Name").Background)));
            Assert.That(Of(Cell("From").BorderBrush), Is.EqualTo(Of(Cell("Name").BorderBrush)));
            Assert.That((Cell("Fixed").Background as SolidColorBrush)?.Color ?? Colors.Transparent, Is.Not.EqualTo(ReopeTokens.Light.InputBg).Or.EqualTo(Colors.Transparent));
            Assert.That(Cell("Fixed").BorderBrush, Is.Not.SameAs(Cell("Name").BorderBrush));
        }

        [TestCase(WindowStyle.SingleBorderWindow)]
        [TestCase(WindowStyle.ToolWindow)]
        public void dialog_caption_matches_tool_window(WindowStyle kind)
        {
            var bar = Render(new ContentControl { Content = "Title" }, style: ReopeStyles.TitleBar);
            var buttons = Find<Button>(bar).Select(b => b.Name).ToArray();
            Assert.That(buttons, Is.EqualTo(new[] { "PART_Help", "PART_Close" }), kind.ToString());
            Assert.That(Find<Border>(bar).First().BorderThickness.Bottom, Is.EqualTo(2));
        }

        [Test]
        public void window_gets_styles_and_a_working_close()
        {
            var w = new Window();
            w.ApplyReopeTheme();
            Assert.That(w.Resources.MergedDictionaries.Count, Is.EqualTo(2));
            w.ApplyReopeTheme();
            Assert.That(w.Resources.MergedDictionaries.Count, Is.EqualTo(2), "applied twice, merged once");
            Assert.That(Of(w.Background), Is.EqualTo(Of(w.FindResource("Reope.SurfaceBrush"))));
            Assert.That(w.CommandBindings.Cast<System.Windows.Input.CommandBinding>().Count(b => b.Command == SystemCommands.CloseWindowCommand), Is.EqualTo(1));
        }

        [Test]
        public void selected_tab_does_not_make_its_page_semibold()
        {
            var text = new TextBlock { Text = "page" };
            var tabs = new TabControl();
            tabs.Items.Add(new TabItem { Header = "One", Content = text });
            Render(tabs);
            var header = Find<ContentPresenter>(tabs).First(p => Equals(p.Content, "One"));
            Assert.That(System.Windows.Documents.TextElement.GetFontWeight(header), Is.EqualTo(FontWeights.SemiBold));
            Assert.That(text.FontWeight, Is.EqualTo(FontWeights.Normal));
        }

        [TestCase(typeof(TextBox))]
        [TestCase(typeof(NumberBox))]
        public void field_padding_is_applied_once(System.Type type)
        {
            var box = (TextBox)System.Activator.CreateInstance(type);
            box.Text = "1";
            box.Width = 120;
            box.HorizontalAlignment = HorizontalAlignment.Left;
            Render(box);
            box.UpdateLayout();
            // 8 of padding, the hairline, and WPF's own 2 for the caret.
            Assert.That(box.GetRectFromCharacterIndex(0).X, Is.InRange(8, 12));
        }

        [Test]
        public void listview_without_a_gridview_shows_its_items()
        {
            var view = new ListView { Width = 200, Height = 100 };
            view.Items.Add("Supply 100");
            Render(view);
            Assert.That(Find<TextBlock>(view).Any(t => t.Text == "Supply 100"));
        }

        [Test]
        public void selected_tree_item_uses_the_text_colour_for_selection()
        {
            var item = new TreeViewItem { Header = "node", IsSelected = true };
            var tree = new TreeView { Width = 200, Height = 100 };
            tree.Items.Add(item);
            var host = new StackPanel { Resources = new ResourceDictionary() };
            host.Resources.MergedDictionaries.Add(ReopeResources.Build(ReopeThemeKind.Light, ReopeDensity.Comfortable, true));
            host.Resources.MergedDictionaries.Add(ReopeResources.Controls());
            host.Children.Add(tree);
            Layout(host);
            Assert.That(Of(item.Foreground), Is.EqualTo(SystemColors.HighlightTextColor));
        }

        [TestCase(typeof(CheckBox))]
        [TestCase(typeof(RadioButton))]
        public void long_toggle_label_wraps(System.Type type)
        {
            var text = new TextBlock { Text = "Skip elements that already have a number from an earlier run of the tool", TextWrapping = TextWrapping.Wrap };
            var toggle = (ContentControl)System.Activator.CreateInstance(type);
            toggle.Content = text;
            Render(toggle);
            Assert.That(text.ActualHeight, Is.GreaterThan(30));
        }

        [TestCase(ReopeStyles.MessageDanger)]
        [TestCase(ReopeStyles.MessageWarning)]
        public void messages_render(string style)
        {
            Assert.That(Render(new ContentControl { Content = "text" }, style: style).ActualHeight, Is.GreaterThan(0));
        }

        [Test]
        public void field_error_uses_danger_text()
        {
            var t = Render(new TextBlock { Text = "Required" }, style: ReopeStyles.FieldError);
            Assert.That(Of(t.Foreground), Is.EqualTo(ReopeTokens.Light.DangerText));
        }
    }
}
