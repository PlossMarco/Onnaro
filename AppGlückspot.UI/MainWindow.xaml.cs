using AppGlueckspot.Core;
using AppGlueckspot.Data;
using Microsoft.EntityFrameworkCore;
using System.Text;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Data;
using System.Windows.Documents;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Navigation;
using System.Windows.Shapes;

namespace AppGlueckspot.UI
{

    public partial class MainWindow : Window
    {
        public MainWindow()
        {
            InitializeComponent();
            using var context = new AppDbContext();
            context.Database.Migrate();
        }
        private void TestButton_Click(object sender, RoutedEventArgs e)
        {
            var service = new UserService();
            service.AddUser("Testuser", 100);

            var alle = service.GetAllUsers();
            var text = string.Join("\n", alle.Select(u => $"{u.Id}: {u.Name} – {u.Tickets} Tickets"));
            MessageBox.Show(text, $"{alle.Count} User in der DB");
        }
        private void TestButton_Click2(object sender, RoutedEventArgs e)
        {
            var service = new UserService();
            service.AddTicket(1);

            var alle = service.GetAllUsers();
            var text = string.Join("\n", alle.Select(u => $"{u.Id}: {u.Name} – {u.Tickets} Tickets"));
            MessageBox.Show(text, $"{alle.Count} User in der DB");
        }
        private void TestButton_Click3(object sender, RoutedEventArgs e)
        {
            var service = new PotService();
            var pot = service.AddPot("Tagestopf", 500, DateTime.Now.AddDays(1), Runtime.Tag);

            var alle = service.GetAllPots();
            var text = string.Join("\n", alle.Select(p => $"{p.Id}: {p.Name} – {p.Prize} Jackpot {p.Runtime} {p.Payout}"));
            MessageBox.Show(text, $"alt: {alle.Count} Gewinn / Tickets");

            var partService = new ParticipationService();
            partService.AddParticipation(1, pot.Id, 30);
        }
        private void TestButton_Click4(object sender, RoutedEventArgs e)
        {
            var service = new DrawService();
            var draw = service.AddDraw(1);
            MessageBox.Show($"User {draw.UserId} hat {draw.Payout} gewonnen!\nZeitpunkt: {draw.Drawing}");
        }
    }
}