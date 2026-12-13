using System;

namespace SmartPark;

public class ExitRecord
{
    public string PlateNumber { get; set; } = "";
    public string SlotId { get; set; } = "";
    public DateTime EntryTime { get; set; }
    public DateTime ExitTime { get; set; }
    public int Duration { get; set; }
    public decimal Fee { get; set; }
}