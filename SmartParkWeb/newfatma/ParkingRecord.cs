namespace SmartPark.Models
{
    public class ParkingRecord
    {
        public int RecordId { get; set; }
        public string PlateNumber { get; set; } = string.Empty;
        public string SlotId { get; set; } = string.Empty;
        public DateTime EntryTime { get; set; }
        public DateTime? ExitTime { get; set; }
        public double DurationHours { get; set; }
        public double DurationMinutes { get; set; }
        public decimal Fee { get; set; }
        public string Status { get; set; } = "Active";
    }
}