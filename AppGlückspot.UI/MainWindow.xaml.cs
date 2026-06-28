using AppGlueckspot.Core;
using AppGlueckspot.Data;
using AppGlueckspot.UI.Views;
using Microsoft.EntityFrameworkCore;
using System.Windows;
using System.IO;
using System.Windows.Controls;
using System.Xml.Linq;

namespace AppGlueckspot.UI
{
    public partial class MainWindow : Window
    {
        // Die vier Screens als Felder — werden einmal erzeugt und wiederverwendet
        private HomePage? homePage;
        private MyTicketsPage? ticketsPage;
        private WinnersPage? winnersPage;
        private ProfilePage? profilePage;

        public MainWindow()
        {
            InitializeComponent();
            using var context = new AppDbContext();
            context.Database.Migrate();

            if (File.Exists("session.txt"))
            {
                var userIdText = File.ReadAllText("session.txt");
                var userId = int.Parse(userIdText);
                var user = context.Users.FirstOrDefault(u => u.Id == userId);
                AppState.CurrentUser = user;
                NavBar.Visibility = Visibility.Visible;

                homePage = new HomePage();
                ticketsPage = new MyTicketsPage();
                winnersPage = new WinnersPage();
                profilePage = new ProfilePage();
                MainContent.Content = homePage;
            }
            else
            {
                MainContent.Content = new LoginPage();
            }

            // Pots erstellen
            if (!context.Pots.Any())
            {
                // Berechnung Runtime Weekly
                int heute = (int)DateTime.Today.DayOfWeek;
                int freitag = (int)DayOfWeek.Friday;
                int weeklyPayout = (freitag - heute + 7) % 7;

                // Berechnung Runtime Monthly
                int tageImMonat = DateTime.DaysInMonth(DateTime.Today.Year, DateTime.Today.Month);
                var monthlyPayout = new DateTime(DateTime.Today.Year, DateTime.Today.Month, tageImMonat).AddHours(12);

                // Berechnung Runtime Yearly
                var yearlyPayout = new DateTime(DateTime.Today.Year, 12, 1).AddHours(12);

                var potService = new PotService();
                potService.AddPot("Daily", 0, DateTime.Today.AddHours(12), Runtime.Tag);
                potService.AddPot("Weekly", 0, DateTime.Today.AddDays(weeklyPayout).AddHours(12), Runtime.Woche);
                potService.AddPot("Monthly", 0, monthlyPayout, Runtime.Monat);
                potService.AddPot("Yearly", 0, yearlyPayout, Runtime.Jahr);

            }
        }

        private void NavHome_Click(object sender, RoutedEventArgs e)
        {
            homePage = new HomePage();
            MainContent.Content = homePage;
        }

        private void NavTickets_Click(object sender, RoutedEventArgs e)
        {
            ticketsPage = new MyTicketsPage();
            MainContent.Content = ticketsPage;
        }

        private void NavWinners_Click(object sender, RoutedEventArgs e)
        {
            winnersPage = new WinnersPage();
            MainContent.Content = winnersPage;
        }

        private void NavProfile_Click(object sender, RoutedEventArgs e)
        {
            profilePage = new ProfilePage();
            MainContent.Content = profilePage;
        }

        public void LoginSuccessful()
        {
            homePage = new HomePage();
            ticketsPage = new MyTicketsPage();
            winnersPage = new WinnersPage();
            profilePage = new ProfilePage();
            NavBar.Visibility = Visibility.Visible;
            MainContent.Content = homePage;
        }
    }
}