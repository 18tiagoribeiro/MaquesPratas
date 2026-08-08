using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductImage> ProductImages => Set<ProductImage>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Category>(entity =>
        {
            entity.Property(category => category.Name).HasMaxLength(100).IsRequired();
            entity.Property(category => category.Slug).HasMaxLength(120).IsRequired();
            entity.HasIndex(category => category.Slug).IsUnique();

            entity.HasData(
                new Category { Id = 1, Name = "Brincos", Slug = "brincos" },
                new Category { Id = 2, Name = "Colares", Slug = "colares" }
            );
        });

        modelBuilder.Entity<Product>(entity =>
        {
            entity.Property(product => product.Name).HasMaxLength(160).IsRequired();
            entity.Property(product => product.Slug).HasMaxLength(180).IsRequired();
            entity.Property(product => product.Description).HasMaxLength(2000);
            entity.Property(product => product.Price).HasPrecision(10, 2);
            entity.HasIndex(product => product.Slug).IsUnique();
            entity
                .HasOne(product => product.Category)
                .WithMany(category => category.Products)
                .HasForeignKey(product => product.CategoryId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasData(
                new Product
                {
                    Id = 1, Name = "Brinco Ponto de Luz", Slug = "brinco-ponto-de-luz",
                    Description = "Brinco delicado em prata para o dia a dia.",
                    Price = 59.90m, InStock = true, FreeShipping = false, CategoryId = 1
                },
                new Product
                {
                    Id = 2, Name = "Brinco Argola Clássica", Slug = "brinco-argola-classica",
                    Description = "Argola clássica com acabamento polido.",
                    Price = 89.90m, InStock = true, FreeShipping = true, CategoryId = 1
                },
                new Product
                {
                    Id = 3, Name = "Colar Coração Prata", Slug = "colar-coracao-prata",
                    Description = "Colar com pingente de coração em prata.",
                    Price = 129.90m, InStock = true, FreeShipping = true, CategoryId = 2
                }
            );
        });

        modelBuilder.Entity<ProductImage>(entity =>
        {
            entity.Property(image => image.Url).HasMaxLength(500).IsRequired();
            entity.Property(image => image.AltText).HasMaxLength(200);
            entity
                .HasOne(image => image.Product)
                .WithMany(product => product.Images)
                .HasForeignKey(image => image.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasData(
                new ProductImage { Id = 1, ProductId = 1, Url = "https://placehold.co/800x800?text=Brinco", AltText = "Brinco Ponto de Luz", SortOrder = 0 },
                new ProductImage { Id = 2, ProductId = 2, Url = "https://placehold.co/800x800?text=Argola", AltText = "Brinco Argola Clássica", SortOrder = 0 },
                new ProductImage { Id = 3, ProductId = 3, Url = "https://placehold.co/800x800?text=Colar", AltText = "Colar Coração Prata", SortOrder = 0 }
            );
        });
    }
}
