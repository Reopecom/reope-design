using System;
using System.Diagnostics;
using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Shapes;

namespace Reope.Design.Wpf
{
    /// <summary>
    /// Help inside the tool, never a second window: the first-run text again and a link to the docs. Put it in the
    /// Grid that holds the tool's content; it covers the right side, the whole width in a narrow pane. ApplicationCommands.Help
    /// opens it, so the title bar's Help button and F1 open the same drawer. Focus moves in when it opens and goes back
    /// when it closes. Escape closes the drawer only, not the dialog around it.
    /// </summary>
    public class HelpDrawer : Border
    {
        public static readonly DependencyProperty IsOpenProperty = DependencyProperty.Register(nameof(IsOpen), typeof(bool), typeof(HelpDrawer),
            new FrameworkPropertyMetadata(false, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault, (o, e) => ((HelpDrawer)o).Show((bool)e.NewValue)));

        const double DrawerWidth = 320;

        readonly TextBlock does = Paragraph();
        readonly TextBlock changes = Paragraph();
        readonly Hyperlink link = new Hyperlink(new Run("Read more in the docs"));
        readonly Button close = new Button { ToolTip = "Close help" };
        readonly CommandBinding help;
        Window window;
        IInputElement opener;

        public HelpDrawer()
        {
            Visibility = Visibility.Collapsed;
            HorizontalAlignment = HorizontalAlignment.Right;
            BorderThickness = new Thickness(1, 0, 0, 0);
            SetResourceReference(BackgroundProperty, "Reope.SurfaceRaisedBrush");
            SetResourceReference(BorderBrushProperty, "Reope.BorderBrush");
            SetResourceReference(PaddingProperty, "Reope.MessagePadding");

            var cross = new Path { Data = Geometry.Parse("M0,0 L9,9 M9,0 L0,9"), StrokeThickness = 1.5, StrokeStartLineCap = PenLineCap.Round, StrokeEndLineCap = PenLineCap.Round };
            cross.SetResourceReference(Shape.StrokeProperty, "Reope.TextBrush");
            close.Content = cross;
            close.SetResourceReference(StyleProperty, ReopeStyles.ButtonSubtle);
            AutomationProperties.SetName(close, "Close help");
            close.Click += (s, e) => SetCurrentValue(IsOpenProperty, false);
            DockPanel.SetDock(close, Dock.Right);
            var title = new TextBlock { Text = "Help", FontWeight = FontWeights.SemiBold, VerticalAlignment = VerticalAlignment.Center };
            title.SetResourceReference(TextBlock.FontSizeProperty, "Reope.TextSizeLg");

            link.SetResourceReference(TextElement.ForegroundProperty, "Reope.AccentTextBrush");
            link.RequestNavigate += (s, e) =>
            {
                // Web pages only: the shell would run a file path.
                if (e.Uri.IsAbsoluteUri && (e.Uri.Scheme == Uri.UriSchemeHttps || e.Uri.Scheme == Uri.UriSchemeHttp))
                    Process.Start(new ProcessStartInfo(e.Uri.AbsoluteUri) { UseShellExecute = true });
                e.Handled = true;
            };
            var more = Paragraph();
            more.Inlines.Add(link);

            Child = new ScrollViewer
            {
                VerticalScrollBarVisibility = ScrollBarVisibility.Auto,
                Content = new StackPanel { Children = { new DockPanel { Children = { close, title } }, does, changes, more } },
            };

            help = new CommandBinding(ApplicationCommands.Help, (s, e) => SetCurrentValue(IsOpenProperty, true));
            // shortcut: binds Help on the window, so in a Revit dock pane it is Revit's main window; scope it to the pane if two tools share one
            Loaded += (s, e) =>
            {
                window = Window.GetWindow(this);
                window?.CommandBindings.Add(help);
            };
            Unloaded += (s, e) => window?.CommandBindings.Remove(help);
            // Handled here, the key never reaches the dialog's Cancel button or its own Escape handler.
            KeyDown += (s, e) =>
            {
                if (e.Key != Key.Escape) return;
                e.Handled = true;
                SetCurrentValue(IsOpenProperty, false);
            };
        }

        /// <summary>Open or closed. Help and F1 open it; Close and Escape close it.</summary>
        public bool IsOpen { get { return (bool)GetValue(IsOpenProperty); } set { SetValue(IsOpenProperty, value); } }

        /// <summary>What the tool does, as on the first-run banner.</summary>
        public string Does { get { return does.Text; } set { does.Text = value; } }

        /// <summary>What it changes in the model, as on the first-run banner.</summary>
        public string Changes { get { return changes.Text; } set { changes.Text = value; } }

        /// <summary>The docs page or section for this tool, dialog or tab. Opens in the browser.</summary>
        public Uri DocsUrl { get { return link.NavigateUri; } set { link.NavigateUri = value; } }

        internal static TextBlock Paragraph()
        {
            var t = new TextBlock { TextWrapping = TextWrapping.Wrap };
            t.SetResourceReference(MarginProperty, "Reope.HintGap");
            return t;
        }

        void Show(bool open)
        {
            if (open) opener = Keyboard.FocusedElement;
            Visibility = open ? Visibility.Visible : Visibility.Collapsed;
            if (open)
            {
                // A drawer that was never shown has no layout yet, and an element with no layout cannot take focus.
                UpdateLayout();
                close.Focus();
            }
            else
            {
                opener?.Focus();
                opener = null;
            }
        }

        protected override Size MeasureOverride(Size constraint)
        {
            var width = Math.Min(constraint.Width, DrawerWidth);
            return new Size(width, base.MeasureOverride(new Size(width, constraint.Height)).Height);
        }
    }
}
