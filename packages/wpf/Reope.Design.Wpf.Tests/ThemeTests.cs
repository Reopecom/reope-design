using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Threading;
using System.Windows;
using System.Windows.Media;
using NUnit.Framework;

namespace Reope.Design.Wpf.Tests
{
    [TestFixture, Apartment(ApartmentState.STA), SingleThreaded]
    public class ThemeTests
    {
        static Application App => Application.Current ?? new Application { ShutdownMode = ShutdownMode.OnExplicitShutdown };
        static Color Of(object brush) => ((SolidColorBrush)brush).Color;

        [SetUp]
        public void Reset()
        {
            ReopeTheme.Set(ReopeThemeKind.Light);
            App.Resources.MergedDictionaries.Clear();
        }

        [Test]
        public void build_has_a_brush_for_every_colour_token()
        {
            var d = ReopeResources.Build(ReopeThemeKind.Light, ReopeDensity.Comfortable, false);
            var fields = typeof(ReopeTokens.Light).GetFields(BindingFlags.Public | BindingFlags.Static);
            Assert.That(fields, Is.Not.Empty);
            foreach (var f in fields)
            {
                var brush = (SolidColorBrush)d["Reope." + f.Name + "Brush"];
                Assert.That(brush.Color, Is.EqualTo(f.GetValue(null)), f.Name);
                Assert.That(brush.IsFrozen, f.Name);
            }
        }

        [Test]
        public void dark_brushes_differ_from_light()
        {
            var light = ReopeResources.Build(ReopeThemeKind.Light, ReopeDensity.Comfortable, false);
            var dark = ReopeResources.Build(ReopeThemeKind.Dark, ReopeDensity.Comfortable, false);
            Assert.That(Of(dark["Reope.SurfaceBrush"]), Is.Not.EqualTo(Of(light["Reope.SurfaceBrush"])));
        }

        [Test]
        public void compact_sizes_come_from_compact()
        {
            Assert.That(ReopeResources.Build(ReopeThemeKind.Light, ReopeDensity.Compact, false)["Reope.ControlHeight"], Is.EqualTo(24.0));
            Assert.That(ReopeResources.Build(ReopeThemeKind.Light, ReopeDensity.Comfortable, false)["Reope.ControlHeight"], Is.EqualTo(28.0));
        }

        // Revit loads every add-in into one process: without the version, WPF takes the fonts
        // from whichever copy of this assembly was loaded first.
        [Test]
        public void font_uris_name_the_assembly_version()
        {
            var version = typeof(ReopeResources).Assembly.GetName().Version;
            var d = ReopeResources.Build(ReopeThemeKind.Light, ReopeDensity.Comfortable, false);
            foreach (var key in new[] { "Reope.FontSans", "Reope.FontMono" })
                Assert.That(((FontFamily)d[key]).BaseUri.OriginalString, Does.Contain(";v" + version + ";component/"), key);
        }

        [Test]
        public void fonts_resolve_from_the_embedded_files()
        {
            var d = ReopeResources.Build(ReopeThemeKind.Light, ReopeDensity.Comfortable, false);
            foreach (var (key, weight, name) in new[] { ("Reope.FontSans", FontWeights.Normal, "Inter"), ("Reope.FontSans", FontWeights.SemiBold, "Inter"), ("Reope.FontMono", FontWeights.Normal, "IBM Plex Mono") })
            {
                var face = new Typeface((FontFamily)d[key], FontStyles.Normal, weight, FontStretches.Normal);
                Assert.That(face.TryGetGlyphTypeface(out var glyphs), key);
                Assert.That(glyphs.FamilyNames.Values, Has.Some.StartsWith(name), key);
                // SemiBold must come from its own file, not from Regular made bold by WPF.
                Assert.That(glyphs.Weight, Is.EqualTo(weight), key + " " + weight);
                Assert.That(glyphs.StyleSimulations, Is.EqualTo(StyleSimulations.None), key + " " + weight);
            }
        }

        [Test]
        public void set_swaps_brushes_in_merged_dictionary()
        {
            App.ApplyReopeTheme();
            var seen = new List<ReopeThemeKind>();
            System.EventHandler<ReopeThemeKind> h = (s, t) => seen.Add(t);
            ReopeTheme.Changed += h;
            try { ReopeTheme.Set(ReopeThemeKind.Dark); }
            finally { ReopeTheme.Changed -= h; }
            Assert.That(Of(App.Resources["Reope.SurfaceBrush"]), Is.EqualTo(ReopeTokens.Dark.Surface));
            Assert.That(seen, Is.EqualTo(new[] { ReopeThemeKind.Dark }));
        }

        [Test]
        public void apply_twice_merges_once()
        {
            App.ApplyReopeTheme();
            App.ApplyReopeTheme();
            Assert.That(App.Resources.MergedDictionaries.Count(m => m.Contains("Reope.Marker")), Is.EqualTo(1));
        }

        [Test]
        public void light_only_ignores_dark()
        {
            var w = new Window();
            var normal = new Window();
            w.ApplyReopeTheme(lightOnly: true);
            normal.ApplyReopeTheme();
            ReopeTheme.Set(ReopeThemeKind.Dark);
            Assert.That(Of(w.Resources["Reope.SurfaceBrush"]), Is.EqualTo(ReopeTokens.Light.Surface));
            Assert.That(Of(normal.Resources["Reope.SurfaceBrush"]), Is.EqualTo(ReopeTokens.Dark.Surface));
        }
    }
}
