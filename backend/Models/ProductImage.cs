namespace backend.Models;

public class ProductImage
{
    public int Id { get; set; }
    public required string Url { get; set; }
    public string? AltText { get; set; }
    public int SortOrder { get; set; }
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
}
