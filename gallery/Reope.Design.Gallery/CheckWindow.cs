using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Markup;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using Reope.Design.Wpf;

namespace Reope.Design.Gallery
{
    public static class CheckWindow
    {
        public static Window Create()
        {
            var assembly = typeof(CheckWindow).Assembly;
            Window window;
            using (var xaml = assembly.GetManifestResourceStream("CheckWindow.xaml"))
                window = (Window)XamlReader.Load(xaml);
            var logo = new BitmapImage();
            using (Stream png = assembly.GetManifestResourceStream("reope-logo-small.png"))
            {
                logo.BeginInit();
                logo.CacheOption = BitmapCacheOption.OnLoad;
                logo.StreamSource = png;
                logo.EndInit();
            }
            ((ImageBrush)window.FindName("LogoMask")).ImageSource = logo;
            ((FrameworkElement)window.FindName("CloseButton")).MouseLeftButtonUp += (s, e) => window.Close();
            ((Border)window.FindName("TitleBar")).MouseLeftButtonDown += (s, e) => window.DragMove();
            window.ApplyReopeTheme();
            return window;
        }
    }
}
