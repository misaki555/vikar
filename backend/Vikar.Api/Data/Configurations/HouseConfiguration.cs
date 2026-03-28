using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Vikar.Api.Models;

namespace Vikar.Api.Data.Configurations;

public class HouseConfiguration : IEntityTypeConfiguration<House>
{
    public void Configure(EntityTypeBuilder<House> builder)
    {
        builder.ToTable("house");

        builder.HasKey(h => h.HouseId);

        builder.Property(h => h.HouseId)
            .HasColumnName("house_id");

        builder.Property(h => h.HouseName)
            .HasColumnName("house_name")
            .IsRequired();

        builder.Property(h => h.Area)
            .HasColumnName("area");

        builder.Property(h => h.Children)
            .HasColumnName("children");
        
        builder.Property(h => h.Norm)
            .HasColumnName("norm");
    }
}