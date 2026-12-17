using System;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Shapes;

namespace Reope.Design.Wpf
{
    /// <summary>
    /// A compact banner at the top of the tool on its first run: what the tool does, what it changes, and Got it.
    /// It never blocks the tool. It only displays: the app sets IsOpen on the first run and stores Got it (Dismissed)
    /// or the first finished run. Give HelpDrawer the same text.
    /// </summary>
    public class FirstRunBanner : Border
    {
        public static readonly DependencyProperty IsOpenProperty = DependencyProperty.Register(nameof(IsOpen), typeof(bool), typeof(FirstRunBanner),
            new FrameworkPropertyMetadata(false, FrameworkPropertyMetadataOptions.BindsTwoWayByDefault,
                (o, e) => ((UIElement)o).Visibility = (bool)e.NewValue ? Visibility.Visible : Visibility.Collapsed));

        readonly TextBlock does = HelpDrawer.Paragraph();
        readonly TextBlock changes = HelpDrawer.Paragraph();

        public FirstRunBanner()
        {
            Visibility = Visibility.Collapsed;
            SetResourceReference(BackgroundProperty, "Reope.InfoTintBrush");
            SetResourceReference(CornerRadiusProperty, "Reope.CornerSm");
            SetResourceReference(PaddingProperty, "Reope.MessagePadding");

            var icon = new Path { Data = Geometry.Parse("M7,0.75 A6.25,6.25 0 1 1 6.99,0.75 Z M7,6.5 L7,10 M7,3.9 L7,4.1"), StrokeThickness = 1.5,
                StrokeStartLineCap = PenLineCap.Round, StrokeEndLineCap = PenLineCap.Round, VerticalAlignment = VerticalAlignment.Top };
            icon.SetResourceReference(Shape.StrokeProperty, "Reope.InfoTextBrush");
            DockPanel.SetDock(icon, Dock.Left);
            var gotIt = new Button { Content = "Got it", VerticalAlignment = VerticalAlignment.Top };
            gotIt.SetResourceReference(MarginProperty, "Reope.LabelGap");
            gotIt.Click += (s, e) =>
            {
                SetCurrentValue(IsOpenProperty, false);
                Dismissed?.Invoke(this, EventArgs.Empty);
            };
            DockPanel.SetDock(gotIt, Dock.Right);
            var text = new StackPanel { Children = { does, changes } };
            text.SetResourceReference(MarginProperty, "Reope.LabelGap");
            Child = new DockPanel { Children = { icon, gotIt, text } };
        }

        /// <summary>True on the tool's first run. Got it sets it back to false.</summary>
        public bool IsOpen { get { return (bool)GetValue(IsOpenProperty); } set { SetValue(IsOpenProperty, value); } }

        /// <summary>What the tool does, in one sentence.</summary>
        public string Does { get { return does.Text; } set { does.Text = value; } }

        /// <summary>What it changes in the model, and how to undo it.</summary>
        public string Changes { get { return changes.Text; } set { changes.Text = value; } }

        /// <summary>Got it was pressed: store it, so the banner does not show again.</summary>
        public event EventHandler Dismissed;
    }
}
