namespace backend.Dtos;

public record CategoryResponse(int Id, string Name, string Slug);

public record ProductImageResponse(int Id, string Url, string? AltText, int SortOrder);

public record ProductSummaryResponse(
    int Id,
    string Name,
    string Slug,
    string? Description,
    decimal Price,
    bool InStock,
    bool FreeShipping,
    string? ImageUrl,
    CategoryResponse Category
);

public record ProductDetailsResponse(
    int Id,
    string Name,
    string Slug,
    string? Description,
    decimal Price,
    bool InStock,
    bool FreeShipping,
    CategoryResponse Category,
    IReadOnlyCollection<ProductImageResponse> Images
);

public record ProductRequest(
    string Name,
    string? Description,
    decimal Price,
    bool InStock,
    int CategoryId
);
