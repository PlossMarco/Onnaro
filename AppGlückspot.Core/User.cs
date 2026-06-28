namespace AppGlueckspot.Core
{
    public class User
    {
        // Properties
        public int Id { get; set; }
        public decimal Tickets { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Password { get; set; }
        public bool Active { get; set; } = true;
        public string? ResetCode { get; set; }
        public DateTime? ResetCodeExpiry { get; set; }
    }
}
