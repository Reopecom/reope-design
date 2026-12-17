using System;
using System.Reflection;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Controls.Primitives;
using System.Windows.Data;
using Reope.Design.Wpf;

namespace Reope.Design.Gallery
{
    /// <summary>Every styled control in every state, with sample data. Built in code, so WarmBench can byte-load it.</summary>
    public static class GalleryWindow
    {
        public static Window Create()
        {
            var window = new Window { Title = "Reope gallery", Width = 760, Height = 780 };
            NameScope.SetNameScope(window, new NameScope());
            window.ApplyReopeTheme();

            var density = ReopeDensity.Comfortable;
            var theme = new Button { Content = "Switch theme" };
            theme.Click += (s, e) => ReopeTheme.Set(ReopeTheme.Current == ReopeThemeKind.Light ? ReopeThemeKind.Dark : ReopeThemeKind.Light);
            var size = new Button { Content = "Switch density", Margin = new Thickness(8, 0, 0, 0) };
            size.Click += (s, e) =>
            {
                density = density == ReopeDensity.Comfortable ? ReopeDensity.Compact : ReopeDensity.Comfortable;
                window.ApplyReopeTheme(density);
            };
            var bar = Row(theme, size);
            bar.Margin = new Thickness(12);
            DockPanel.SetDock(bar, Dock.Top);

            var tabs = new TabControl { Margin = new Thickness(12, 0, 12, 12) };
            window.RegisterName("Pages", tabs);
            Add(tabs, "Buttons", Buttons());
            Add(tabs, "Inputs", Inputs());
            Add(tabs, "Lists and grids", Lists());
            Add(tabs, "Progress and messages", Progress());
            Add(tabs, "Dialogs", Dialogs());
            Add(tabs, "Title bars", TitleBars());
            Add(tabs, "First run and help", FirstRun());

            var root = new DockPanel();
            root.SetResourceReference(Panel.BackgroundProperty, "Reope.SurfaceBrush");
            root.Children.Add(bar);
            root.Children.Add(tabs);
            window.Content = root;
            return window;
        }

        static void Add(TabControl tabs, string header, UIElement page) =>
            tabs.Items.Add(new TabItem { Header = header, Content = new ScrollViewer { Content = page, VerticalScrollBarVisibility = ScrollBarVisibility.Auto, Padding = new Thickness(0, 12, 0, 0) } });

        static StackPanel Buttons()
        {
            var page = new StackPanel();
            foreach (var kind in new[] {
                new[] { "Default", null, "Cancel" },
                new[] { "Main", ReopeStyles.ButtonPrimary, "Renumber" },
                new[] { "Subtle", ReopeStyles.ButtonSubtle, "Show more" },
                new[] { "Danger", ReopeStyles.ButtonDanger, "Delete" } })
            {
                Func<Button> make = () => Styled(new Button { Content = kind[2], MinWidth = 96 }, kind[1]);
                page.Children.Add(Card(kind[0], Row(
                    State("Default", make()),
                    State("Hover", Force(make(), typeof(UIElement), "IsMouseOver")),
                    State("Pressed", Force(make(), typeof(ButtonBase), "IsPressed")),
                    State("Focus", Focused(make())),
                    State("Disabled", Disabled(make())))));
            }
            var loading = new StackPanel();
            loading.Children.Add(Disabled(Styled(new Button { Content = "Renumbering…", HorizontalAlignment = HorizontalAlignment.Left }, ReopeStyles.ButtonPrimary)));
            loading.Children.Add(new ProgressBar { Value = 60, Width = 160, HorizontalAlignment = HorizontalAlignment.Left, Margin = new Thickness(0, 8, 0, 0) });
            page.Children.Add(Card("Loading", loading));
            return page;
        }

        static StackPanel Inputs()
        {
            var page = new StackPanel();
            Func<TextBox> text = () => new TextBox { Text = "D-0100", Width = 120 };
            var error = new StackPanel();
            error.Children.Add(Invalid(text()));
            error.Children.Add(Styled(new TextBlock { Text = "Prefix is in use" }, ReopeStyles.FieldError));
            page.Children.Add(Card("Text field", Row(
                State("Default", text()),
                State("Hover", Force(text(), typeof(UIElement), "IsMouseOver")),
                State("Focus", Focused(text())),
                State("Disabled", Disabled(text())),
                State("Error", error))));
            page.Children.Add(Card("Number field (sample)", Row(
                State("Default", new NumberBox { Minimum = 1, Maximum = 1000, Unit = "mm", Text = "200" }),
                State("Error", new NumberBox { Minimum = 1, Maximum = 1000, Unit = "mm", Text = "1200" }),
                State("Disabled", Disabled(new NumberBox { Unit = "mm", Text = "200" })),
                State("Password", new PasswordBox { Password = "sample", Width = 120 }))));
            Func<ComboBox> combo = () => new ComboBox { Width = 130, ItemsSource = new[] { "Plan 01", "Plan 02", "Plan 03" }, SelectedIndex = 1 };
            var editable = combo();
            editable.IsEditable = true;
            page.Children.Add(Card("Select (sample)", Row(
                State("Default", combo()),
                State("Hover", Force(combo(), typeof(UIElement), "IsMouseOver")),
                State("Focus", Focused(combo())),
                State("Editable", editable),
                State("Disabled", Disabled(combo())))));
            page.Children.Add(Card("Check box", Row(
                State("Off", new CheckBox { Content = "_Linked" }),
                State("On", new CheckBox { Content = "Linked", IsChecked = true }),
                State("Mixed", new CheckBox { Content = "Linked", IsThreeState = true, IsChecked = null }),
                State("Focus", Focused(new CheckBox { Content = "Linked" })),
                State("Disabled", Disabled(new CheckBox { Content = "Linked", IsChecked = true })))));
            page.Children.Add(Card("Radio button", Row(
                State("Off", new RadioButton { Content = "All", GroupName = "a" }),
                State("On", new RadioButton { Content = "All", GroupName = "b", IsChecked = true }),
                State("Hover", Force(new RadioButton { Content = "All", GroupName = "c" }, typeof(UIElement), "IsMouseOver")),
                State("Focus", Focused(new RadioButton { Content = "All", GroupName = "d" })),
                State("Disabled", Disabled(new RadioButton { Content = "All", GroupName = "e", IsChecked = true })))));
            return page;
        }

        public class Duct
        {
            public bool Pick { get; set; }
            public string Name { get; set; }
            public string Size { get; set; }
            public string Level { get; set; }
        }

        static StackPanel Lists()
        {
            var page = new StackPanel();
            var list = new ListBox { Width = 180, ItemsSource = new[] { "Supply 100", "Extract 200", "Exhaust 003" }, SelectedIndex = 1 };
            var tree = new TreeView { Width = 200, Height = 130 };
            var node = new TreeViewItem { Header = "Plan 02", IsExpanded = true };
            node.Items.Add(new TreeViewItem { Header = "Supply 100", IsSelected = true });
            node.Items.Add(new TreeViewItem { Header = "Extract 200" });
            tree.Items.Add(node);
            tree.Items.Add(new TreeViewItem { Header = "Plan 03" });
            page.Children.Add(Card("List and tree (sample data)", Row(State("List", list), State("Tree", tree))));

            var grid = new DataGrid { AutoGenerateColumns = false, CanUserAddRows = false };
            // DataGridCheckBoxColumn brings its own style; a template column gets the Reope check box.
            var box = new FrameworkElementFactory(typeof(CheckBox));
            box.SetBinding(ToggleButton.IsCheckedProperty, new Binding("Pick") { UpdateSourceTrigger = UpdateSourceTrigger.PropertyChanged });
            box.SetValue(Control.PaddingProperty, new Thickness(0));
            grid.Columns.Add(new DataGridTemplateColumn { Header = "", CellTemplate = new DataTemplate { VisualTree = box }, IsReadOnly = true });
            grid.Columns.Add(new DataGridTextColumn { Header = "Name", Binding = new Binding("Name"), IsReadOnly = true, Width = new DataGridLength(1, DataGridLengthUnitType.Star) });
            grid.Columns.Add(new DataGridTextColumn { Header = "Size", Binding = new Binding("Size"), Width = 100 });
            grid.Columns.Add(new DataGridComboBoxColumn { Header = "Level", SelectedItemBinding = new Binding("Level"), ItemsSource = new[] { "Plan 01", "Plan 02", "Plan 03" }, Width = 120 });
            var rows = new[] {
                new Duct { Name = "Supply O-100", Size = "Ø 200", Level = "Plan 01" },
                new Duct { Pick = true, Name = "Extract O-200", Size = "Ø 160", Level = "Plan 02" },
                new Duct { Name = "Exhaust 003", Size = "Ø 100", Level = "Plan 02" },
                new Duct { Name = "Outdoor 080", Size = "Ø 800", Level = "Plan 03" } };
            grid.ItemsSource = rows;
            grid.SelectedIndex = 1;
            page.Children.Add(Card("Table, 1 selected (sample data)", grid));

            var view = new GridView();
            view.Columns.Add(new GridViewColumn { Header = "Name", DisplayMemberBinding = new Binding("Name"), Width = 220 });
            view.Columns.Add(new GridViewColumn { Header = "Size", DisplayMemberBinding = new Binding("Size"), Width = 120 });
            page.Children.Add(Card("List view (sample data)", new ListView { View = view, ItemsSource = rows, SelectedIndex = 2 }));
            return page;
        }

        static StackPanel Progress()
        {
            var page = new StackPanel();
            var bars = new StackPanel();
            bars.Children.Add(State("18 of 42 ducts", new ProgressBar { Value = 43, Width = 320, HorizontalAlignment = HorizontalAlignment.Left }));
            bars.Children.Add(State("Loading, length unknown", new ProgressBar { IsIndeterminate = true, Width = 320, HorizontalAlignment = HorizontalAlignment.Left }));
            page.Children.Add(Card("Progress (sample)", bars));
            page.Children.Add(Card("Error message (sample)", Styled(new ContentControl { Content = "3 ducts could not be renumbered. They are locked by another user." }, ReopeStyles.MessageDanger)));
            page.Children.Add(Card("Warning message (sample)", Styled(new ContentControl { Content = "12 ducts already have a number. They will be skipped." }, ReopeStyles.MessageWarning)));
            var tip = new ToolTip { Content = "Renumber the selected ducts" };
            var anchor = new Button { Content = "Hover for a tooltip", ToolTip = tip, HorizontalAlignment = HorizontalAlignment.Left };
            page.Children.Add(Card("Tooltip", anchor));
            return page;
        }

        static StackPanel Dialogs()
        {
            var page = new StackPanel();
            page.Children.Add(Dialog("Delete 3 views? (sample)", "The views are removed from the model. You can undo this in Revit.", "Delete 3 views", ReopeStyles.ButtonDanger));
            page.Children.Add(Dialog("Renumber 42 ducts? (sample)", "Numbers start at D-0100 on Plan 02.", "Renumber 42 ducts", ReopeStyles.ButtonPrimary));
            return page;
        }

        static UIElement Dialog(string title, string text, string action, string style)
        {
            var body = new StackPanel { Margin = new Thickness(16) };
            body.Children.Add(new TextBlock { Text = text, TextWrapping = TextWrapping.Wrap });
            var buttons = Row(Styled(new Button { Content = action, Margin = new Thickness(0, 0, 8, 0) }, style), new Button { Content = "Cancel" });
            buttons.HorizontalAlignment = HorizontalAlignment.Right;
            buttons.Margin = new Thickness(0, 16, 0, 0);
            body.Children.Add(buttons);
            return Frame(title, body);
        }

        static StackPanel TitleBars()
        {
            var page = new StackPanel();
            page.Children.Add(Frame("Renumber ducts (sample tool window)", new TextBlock { Text = "Tool content", Margin = new Thickness(16) }));
            page.Children.Add(Frame("Pick a level (sample dialog)", new TextBlock { Text = "Dialog content", Margin = new Thickness(16) }));
            return page;
        }

        // The same text for the banner and the drawer, as a tool gives both.
        const string Does = "Renumbers the selected ducts by level and system.";
        const string Changes = "Changes the Mark of each duct. Undo in Revit takes the numbers back.";
        static readonly Uri Docs = new Uri("https://docs.example.com/renumber-ducts#numbers");

        static StackPanel FirstRun()
        {
            var page = new StackPanel();
            var banner = new FirstRunBanner { IsOpen = true, Does = Does, Changes = Changes };
            var again = new Button { Content = "Show the banner again", HorizontalAlignment = HorizontalAlignment.Left, Visibility = Visibility.Collapsed };
            banner.Dismissed += (s, e) => again.Visibility = Visibility.Visible;
            again.Click += (s, e) => { banner.IsOpen = true; again.Visibility = Visibility.Collapsed; };
            var first = new StackPanel { Width = 320, HorizontalAlignment = HorizontalAlignment.Left };
            first.Children.Add(banner);
            first.Children.Add(again);
            page.Children.Add(Card("First run, at the narrowest pane (sample)", first));
            page.Children.Add(Row(State("Help or F1 opens the drawer", Tool(false)), State("Drawer open", Tool(true))));
            return page;
        }

        // A tool at the narrowest pane: title bar with Help, and the drawer over the content below it.
        static UIElement Tool(bool open)
        {
            var body = new Grid { Height = 220 };
            var content = new StackPanel { Margin = new Thickness(16) };
            content.Children.Add(new TextBox { Text = "D-0100", Width = 120, HorizontalAlignment = HorizontalAlignment.Left });
            content.Children.Add(new TextBlock { Text = "42 ducts on Plan 02.", Margin = new Thickness(0, 8, 0, 0) });
            body.Children.Add(content);
            body.Children.Add(new HelpDrawer { IsOpen = open, Does = Does, Changes = Changes, DocsUrl = Docs });
            var frame = (FrameworkElement)Frame("Renumber ducts", body);
            frame.Width = 320;
            return frame;
        }

        static UIElement Frame(string title, UIElement body)
        {
            var stack = new StackPanel();
            stack.Children.Add(Styled(new ContentControl { Content = title }, ReopeStyles.TitleBar));
            stack.Children.Add(body);
            var border = new Border { Child = stack, BorderThickness = new Thickness(1), Width = 440, HorizontalAlignment = HorizontalAlignment.Left, Margin = new Thickness(0, 0, 0, 16) };
            border.SetResourceReference(Border.BackgroundProperty, "Reope.SurfaceRaisedBrush");
            border.SetResourceReference(Border.BorderBrushProperty, "Reope.BorderBrush");
            return border;
        }

        static UIElement Card(string title, UIElement body)
        {
            var stack = new StackPanel();
            stack.Children.Add(new TextBlock { Text = title, FontWeight = FontWeights.SemiBold, Margin = new Thickness(0, 0, 0, 8) });
            stack.Children.Add(body);
            var border = new Border { Child = stack, BorderThickness = new Thickness(1), Margin = new Thickness(0, 0, 0, 12) };
            border.SetResourceReference(Border.BackgroundProperty, "Reope.SurfaceRaisedBrush");
            border.SetResourceReference(Border.BorderBrushProperty, "Reope.BorderBrush");
            border.SetResourceReference(Border.PaddingProperty, "Reope.MessagePadding");
            border.SetResourceReference(Border.CornerRadiusProperty, "Reope.CornerMd");
            return border;
        }

        static WrapPanel Row(params UIElement[] items)
        {
            var row = new WrapPanel();
            foreach (var item in items) row.Children.Add(item);
            return row;
        }

        static UIElement State(string label, UIElement control)
        {
            var stack = new StackPanel { Margin = new Thickness(0, 0, 12, 4) };
            var caption = new TextBlock { Text = label, Margin = new Thickness(0, 0, 0, 4) };
            caption.SetResourceReference(TextBlock.FontSizeProperty, "Reope.TextSizeXs");
            caption.SetResourceReference(TextBlock.ForegroundProperty, "Reope.TextMutedBrush");
            stack.Children.Add(caption);
            stack.Children.Add(control);
            return stack;
        }

        static T Styled<T>(T element, string key) where T : FrameworkElement
        {
            if (key != null) element.SetResourceReference(FrameworkElement.StyleProperty, key);
            return element;
        }

        static T Disabled<T>(T control) where T : UIElement
        {
            control.IsEnabled = false;
            return control;
        }

        // Hover and press are read-only properties; the gallery sets them so a screenshot can show the state.
        static T Force<T>(T control, Type owner, string property) where T : FrameworkElement
        {
            var key = (DependencyPropertyKey)owner.GetField(property + "PropertyKey", BindingFlags.NonPublic | BindingFlags.Static).GetValue(null);
            control.Loaded += (s, e) => control.SetValue(key, true);
            return control;
        }

        static UIElement Focused(Control control)
        {
            var grid = new Grid();
            grid.Children.Add(control);
            var ring = new Control { IsHitTestVisible = false, Focusable = false };
            ring.SetResourceReference(FrameworkElement.StyleProperty, "Reope.FocusVisual");
            grid.Children.Add(ring);
            return grid;
        }

        static TextBox Invalid(TextBox box)
        {
            box.SetBinding(FrameworkElement.TagProperty, new Binding { Source = "" });
            box.Loaded += (s, e) =>
            {
                var binding = box.GetBindingExpression(FrameworkElement.TagProperty);
                Validation.MarkInvalid(binding, new ValidationError(new ExceptionValidationRule(), binding));
            };
            return box;
        }
    }
}
