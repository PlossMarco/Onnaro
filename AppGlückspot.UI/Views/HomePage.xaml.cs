using System.Windows;
using System.Windows.Controls;
using AppGlueckspot.Data;

namespace AppGlueckspot.UI.Views
{
    public partial class HomePage : UserControl
    {
        public HomePage()
        {
            InitializeComponent();
        }

        private void WatchAd_Click(object sender, RoutedEventArgs e)
        {
            // TODO: Werbung schauen → Ticket verdienen
            MessageBox.Show("Werbung geschaut! +1 Ticket");
        }
    }
}