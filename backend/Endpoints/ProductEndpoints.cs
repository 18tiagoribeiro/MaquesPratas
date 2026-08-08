using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;
using backend.Data;
using backend.Dtos;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Endpoints;

public static class ProductEndpoints
{
    public static IEndpointRouteBuilder MapProductEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/products").WithTags("Products");

        group.MapGet("", async (AppDbContext db) =>
        {
            var products = await db.Products
                .AsNoTracking()
                .OrderBy(product => product.Name)
                .Select(product => new ProductSummaryResponse(
                    product.Id,
                    product.Name,
                    product.Slug,
                    product.Description,
                    product.Price,
                    product.InStock,
                    product.FreeShipping,
                    product.Images.OrderBy(image => image.SortOrder)
                        .Select(image => image.Url).FirstOrDefault(),
                    new CategoryResponse(
                        product.Category.Id,
                        product.Category.Name,
                        product.Category.Slug
                    )
                ))
                .ToListAsync();

            return Results.Ok(products);
        });

        group.MapGet("/{slug}", async (string slug, AppDbContext db) =>
        {
            var product = await db.Products
                .AsNoTracking()
                .Where(product => product.Slug == slug)
                .Select(product => new ProductDetailsResponse(
                    product.Id,
                    product.Name,
                    product.Slug,
                    product.Description,
                    product.Price,
                    product.InStock,
                    product.FreeShipping,
                    new CategoryResponse(
                        product.Category.Id,
                        product.Category.Name,
                        product.Category.Slug
                    ),
                    product.Images.OrderBy(image => image.SortOrder)
                        .Select(image => new ProductImageResponse(
                            image.Id,
                            image.Url,
                            image.AltText,
                            image.SortOrder
                        )).ToList()
                ))
                .SingleOrDefaultAsync();

            return product is null ? Results.NotFound() : Results.Ok(product);
        });

        group.MapPost("", async (ProductRequest request, AppDbContext db) =>
        {
            var errors = Validate(request);
            if (errors.Count > 0)
            {
                return Results.ValidationProblem(errors);
            }

            var category = await db.Categories.FindAsync(request.CategoryId);
            if (category is null)
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["categoryId"] = ["A categoria informada não existe."]
                });
            }

            var product = new Product
            {
                Name = request.Name.Trim(),
                Slug = await CreateUniqueSlug(db, request.Name),
                Description = NormalizeDescription(request.Description),
                Price = request.Price,
                InStock = request.InStock,
                FreeShipping = false,
                CategoryId = category.Id,
                Category = category
            };

            db.Products.Add(product);
            await db.SaveChangesAsync();

            return Results.Created($"/products/{product.Slug}", ToDetails(product));
        });

        group.MapPut("/{id:int}", async (int id, ProductRequest request, AppDbContext db) =>
        {
            var errors = Validate(request);
            if (errors.Count > 0)
            {
                return Results.ValidationProblem(errors);
            }

            var product = await db.Products
                .Include(item => item.Category)
                .Include(item => item.Images)
                .SingleOrDefaultAsync(item => item.Id == id);
            if (product is null)
            {
                return Results.NotFound();
            }

            var category = await db.Categories.FindAsync(request.CategoryId);
            if (category is null)
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["categoryId"] = ["A categoria informada não existe."]
                });
            }

            product.Name = request.Name.Trim();
            product.Slug = await CreateUniqueSlug(db, request.Name, product.Id);
            product.Description = NormalizeDescription(request.Description);
            product.Price = request.Price;
            product.InStock = request.InStock;
            product.CategoryId = category.Id;
            product.Category = category;

            await db.SaveChangesAsync();

            return Results.Ok(ToDetails(product));
        });

        group.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
        {
            var product = await db.Products.FindAsync(id);
            if (product is null)
            {
                return Results.NotFound();
            }

            db.Products.Remove(product);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        return app;
    }

    private static Dictionary<string, string[]> Validate(ProductRequest request)
    {
        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            errors["name"] = ["O nome é obrigatório."];
        }
        else if (request.Name.Trim().Length > 160)
        {
            errors["name"] = ["O nome deve ter no máximo 160 caracteres."];
        }

        if (request.Price < 0)
        {
            errors["price"] = ["O preço não pode ser negativo."];
        }

        if (request.Description?.Trim().Length > 2000)
        {
            errors["description"] = ["A descrição deve ter no máximo 2000 caracteres."];
        }

        if (request.CategoryId <= 0)
        {
            errors["categoryId"] = ["A categoria é obrigatória."];
        }

        return errors;
    }

    private static string? NormalizeDescription(string? description) =>
        string.IsNullOrWhiteSpace(description) ? null : description.Trim();

    private static async Task<string> CreateUniqueSlug(
        AppDbContext db,
        string name,
        int? ignoredProductId = null
    )
    {
        var baseSlug = Slugify(name);
        var slug = baseSlug;
        var suffix = 2;

        while (await db.Products.AnyAsync(product =>
            product.Slug == slug && product.Id != ignoredProductId))
        {
            slug = $"{baseSlug}-{suffix++}";
        }

        return slug;
    }

    private static string Slugify(string value)
    {
        var normalized = value.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var builder = new StringBuilder();

        foreach (var character in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(character) != UnicodeCategory.NonSpacingMark)
            {
                builder.Append(character);
            }
        }

        var slug = Regex.Replace(builder.ToString(), "[^a-z0-9]+", "-").Trim('-');
        return string.IsNullOrEmpty(slug) ? "produto" : slug;
    }

    private static ProductDetailsResponse ToDetails(Product product) =>
        new(
            product.Id,
            product.Name,
            product.Slug,
            product.Description,
            product.Price,
            product.InStock,
            product.FreeShipping,
            new CategoryResponse(
                product.Category.Id,
                product.Category.Name,
                product.Category.Slug
            ),
            product.Images.OrderBy(image => image.SortOrder)
                .Select(image => new ProductImageResponse(
                    image.Id,
                    image.Url,
                    image.AltText,
                    image.SortOrder
                )).ToList()
        );
}
