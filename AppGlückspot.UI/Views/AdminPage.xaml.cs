using System.Collections.ObjectModel;
using System.Windows;
using System.Windows.Controls;
using AppGlueckspot.Core;
using AppGlueckspot.Data;

namespace AppGlueckspot.UI.Views
{
    public partial class AdminPage : UserControl
    {
        private readonly AuditService auditService = new();
        private ObservableCollection<AuditLog> auditLogs = new();

        public AdminPage()
        {
            InitializeComponent();
            LoadAuditLogs();
        }

        private void LoadAuditLogs()
        {
            try
            {
                var logs = auditService.GetLastEvents(1000);

                auditLogs.Clear();
                foreach (var log in logs.OrderByDescending(l => l.Timestamp))
                {
                    auditLogs.Add(log);
                }

                AuditGrid.ItemsSource = auditLogs;
                UpdateStats(logs);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Error loading audit logs: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void UpdateStats(List<AuditLog> logs)
        {
            var total = logs.Count;
            var logins = logs.Count(l => l.EventType == "LOGIN");
            var registrations = logs.Count(l => l.EventType == "REGISTER");
            var stakes = logs.Count(l => l.EventType == "STAKE");

            StatTotalEvents.Text = total.ToString();
            StatLogins.Text = logins.ToString();
            StatRegistrations.Text = registrations.ToString();
            StatStakes.Text = stakes.ToString();
        }

        private void OnApplyFilter(object sender, RoutedEventArgs e)
        {
            try
            {
                var allLogs = auditService.GetLastEvents(1000);
                var filtered = allLogs;

                // Filter by event type
                var eventType = (FilterEventType.SelectedItem as ComboBoxItem)?.Content.ToString();
                if (!string.IsNullOrEmpty(eventType) && eventType != "All Events")
                {
                    filtered = filtered.Where(l => l.EventType == eventType).ToList();
                }

                // Filter by user ID
                if (!string.IsNullOrEmpty(FilterUserId.Text) && int.TryParse(FilterUserId.Text, out int userId))
                {
                    filtered = filtered.Where(l => l.UserId == userId).ToList();
                }

                auditLogs.Clear();
                foreach (var log in filtered.OrderByDescending(l => l.Timestamp))
                {
                    auditLogs.Add(log);
                }

                UpdateStats(filtered);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Error applying filter: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void OnRefresh(object sender, RoutedEventArgs e)
        {
            FilterEventType.SelectedIndex = 0;
            FilterUserId.Text = "";
            LoadAuditLogs();
        }

        private void OnBackToHome(object sender, RoutedEventArgs e)
        {
            var mainWindow = (MainWindow)Window.GetWindow(this);
            mainWindow.MainContent.Content = new HomePage();
        }
    }
}
