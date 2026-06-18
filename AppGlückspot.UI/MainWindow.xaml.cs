using AppGlueckspot.Core;
using AppGlueckspot.Data;
using Microsoft.EntityFrameworkCore;
using System.Windows;
using AppGlueckspot.UI.Views;

namespace AppGlueckspot.UI
{
    public partial class MainWindow : Window
    {
        // Die vier Screens als Felder — werden einmal erzeugt und wiederverwendet
        private HomePage homePage = new HomePage();
        private MyTicketsPage ticketsPage = new MyTicketsPage();
        private WinnersPage winnersPage = new WinnersPage();
        private ProfilePage profilePage = new ProfilePage();

        public MainWindow()
        {
            InitializeComponent();
            using var context = new AppDbContext();
            context.Database.Migrate();

            // Startseite anzeigen
            MainContent.Content = new LoginPage();
        }

        private void NavHome_Click(object sender, RoutedEventArgs e)
        {
            MainContent.Content = homePage;
        }

        private void NavTickets_Click(object sender, RoutedEventArgs e)
        {
            MainContent.Content = ticketsPage;
        }

        private void NavWinners_Click(object sender, RoutedEventArgs e)
        {
            MainContent.Content = winnersPage;
        }

        private void NavProfile_Click(object sender, RoutedEventArgs e)
        {
            MainContent.Content = profilePage;
        }

        public void LoginSuccessful()
        {
            homePage = new HomePage();
            NavBar.Visibility = Visibility.Visible;
            MainContent.Content = homePage;
        }
    }
}