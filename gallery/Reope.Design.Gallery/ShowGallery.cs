using Autodesk.Revit.Attributes;
using Autodesk.Revit.DB;
using Autodesk.Revit.UI;

namespace Reope.Design.Gallery
{
    [Transaction(TransactionMode.ReadOnly)]
    public class ShowGallery : IExternalCommand
    {
        public Result Execute(ExternalCommandData commandData, ref string message, ElementSet elements)
        {
            var window = GalleryWindow.Create();
            new System.Windows.Interop.WindowInteropHelper(window) { Owner = commandData.Application.MainWindowHandle };
            window.Show();
            return Result.Succeeded;
        }
    }
}
