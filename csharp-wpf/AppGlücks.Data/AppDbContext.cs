using Microsoft.EntityFrameworkCore;
using AppGlueckspot.Core;

namespace AppGlueckspot.Data
{
    public class AppDbContext : DbContext
    {
        public DbSet<Pot> Pots { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Participation> Participations { get; set; }
        public DbSet<Draw> Draws { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            optionsBuilder.UseSqlite("Data Source=appgluecks.db");
            optionsBuilder.ConfigureWarnings(w => w.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.RelationalEventId.PendingModelChangesWarning));
        }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Participation>()
                .HasKey(p => new { p.UserId, p.PotId });
            modelBuilder.Entity<User>()
                .HasQueryFilter(u => u.Active);
        }
    }
}
