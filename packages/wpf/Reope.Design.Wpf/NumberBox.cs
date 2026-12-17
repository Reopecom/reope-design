using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;

namespace Reope.Design.Wpf
{
    /// <summary>A text field for a number with an optional range and unit. Out of range sets Validation.HasError.</summary>
    public class NumberBox : TextBox
    {
        public static readonly DependencyProperty MinimumProperty = Register(nameof(Minimum), double.NegativeInfinity);
        public static readonly DependencyProperty MaximumProperty = Register(nameof(Maximum), double.PositiveInfinity);
        public static readonly DependencyProperty UnitProperty = Register(nameof(Unit), "");

        static readonly DependencyPropertyKey HintKey =
            DependencyProperty.RegisterReadOnly(nameof(Hint), typeof(string), typeof(NumberBox), new PropertyMetadata(""));
        public static readonly DependencyProperty HintProperty = HintKey.DependencyProperty;

        // A validation error hangs off a binding whose target is this control; this one exists only for that.
        static readonly DependencyProperty CheckProperty =
            DependencyProperty.Register("Check", typeof(object), typeof(NumberBox));

        sealed class Rule : ValidationRule
        {
            public override ValidationResult Validate(object value, CultureInfo cultureInfo) => ValidationResult.ValidResult;
        }

        static DependencyProperty Register<T>(string name, T fallback) =>
            DependencyProperty.Register(name, typeof(T), typeof(NumberBox), new PropertyMetadata(fallback, (o, e) => ((NumberBox)o).Refresh()));

        public NumberBox()
        {
            SetBinding(CheckProperty, new Binding(nameof(Tag)) { Source = this, Mode = BindingMode.OneWay });
            Refresh();
        }

        public double Minimum { get { return (double)GetValue(MinimumProperty); } set { SetValue(MinimumProperty, value); } }
        public double Maximum { get { return (double)GetValue(MaximumProperty); } set { SetValue(MaximumProperty, value); } }
        public string Unit { get { return (string)GetValue(UnitProperty); } set { SetValue(UnitProperty, value); } }

        /// <summary>The allowed range, for example "1 to 1000 mm". Empty when there is no range.</summary>
        public string Hint => (string)GetValue(HintProperty);

        protected override void OnTextChanged(TextChangedEventArgs e)
        {
            base.OnTextChanged(e);
            Refresh();
        }

        protected override void OnPropertyChanged(DependencyPropertyChangedEventArgs e)
        {
            base.OnPropertyChanged(e);
            if (e.Property == FontSizeProperty) CapWidth();
        }

        void CapWidth()
        {
            if (DependencyPropertyHelper.GetValueSource(this, MaxWidthProperty).BaseValueSource != BaseValueSource.Default) return;
            // About 8 digits plus the unit; a digit is 0.6 em.
            var unit = string.IsNullOrEmpty(Unit) ? 0 : Unit.Length + 1;
            SetCurrentValue(MaxWidthProperty, FontSize * 0.6 * (8 + unit) + 2 * ReopeTokens.Scale.Space2);
        }

        void Refresh()
        {
            CapWidth();
            var c = CultureInfo.CurrentCulture;
            var hasMin = !double.IsInfinity(Minimum);
            var hasMax = !double.IsInfinity(Maximum);
            var suffix = string.IsNullOrEmpty(Unit) ? "" : " " + Unit;
            var range = hasMin && hasMax ? Minimum.ToString(c) + " to " + Maximum.ToString(c) + suffix
                : hasMin ? Minimum.ToString(c) + suffix + " or more"
                : hasMax ? Maximum.ToString(c) + suffix + " or less"
                : "";
            SetValue(HintKey, range);

            var binding = GetBindingExpression(CheckProperty);
            if (binding == null) return;
            var ok = string.IsNullOrWhiteSpace(Text)
                || (double.TryParse(Text, NumberStyles.Float, c, out var n) && n >= Minimum && n <= Maximum);
            if (ok) Validation.ClearInvalid(binding);
            else Validation.MarkInvalid(binding, new ValidationError(new Rule(), binding, range.Length > 0 ? range : "Enter a number", null));
        }
    }
}
