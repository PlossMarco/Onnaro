using AppGlueckspot.Core;
using AppGlueckspot.Data;
using System.Windows;
using System.Windows.Controls;

namespace AppGlueckspot.UI.Views
{
    public partial class HomePage : UserControl
    {
        public HomePage()
        {
            InitializeComponent();
            if (AppState.CurrentUser != null)
            {
                TxtMyTickets.Text = AppState.CurrentUser.Tickets.ToString();
            }
        }

        private void WatchAd_Click(object sender, RoutedEventArgs e)
        {
            var service = new UserService();
            service.AddTicket(AppState.CurrentUser.Id);
            AppState.CurrentUser.Tickets++;
            TxtMyTickets.Text = AppState.CurrentUser.Tickets.ToString();
        }
    }
}