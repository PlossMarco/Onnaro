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
    }
}