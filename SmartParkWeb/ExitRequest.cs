using System;

namespace SmartPark;

public class ExitRequest
{
    public string PlateNumber { get; set; } = "";
    public string SlotId { get; set; } = "";
    public DateTime EntryTime { get; set; }
}