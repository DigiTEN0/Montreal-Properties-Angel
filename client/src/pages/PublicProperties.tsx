import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { PropertyCard } from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Property } from "@shared/schema";
import { Search, SlidersHorizontal } from "lucide-react";

export default function PublicProperties() {
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [bedrooms, setBedrooms] = useState<string>("all");

  const { data: properties, isLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const activeProperties = properties?.filter(p => p.status === "active") || [];

  const filteredProperties = activeProperties.filter((property) => {
    if (selectedNeighborhood !== "all" && property.city !== selectedNeighborhood) {
      return false;
    }

    if (bedrooms !== "all" && property.bedrooms !== parseInt(bedrooms)) {
      return false;
    }

    if (priceRange !== "all") {
      const price = parseFloat(property.price);
      const [min, max] = priceRange.split("-").map(Number);
      if (max) {
        if (price < min || price > max) return false;
      } else {
        if (price < min) return false;
      }
    }

    return true;
  });

  const neighborhoods = Array.from(new Set(activeProperties.map(p => p.city)));

  return (
    <section className="py-12 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8 md:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-4">
            Our Properties
          </h1>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Discover luxury properties in Montreal's most prestigious neighborhoods
          </p>
        </div>

        {/* Filters */}
        <Card className="p-4 md:p-6 mb-8 border-card-border">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-semibold">Filter Properties</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Neighborhood</label>
              <Select value={selectedNeighborhood} onValueChange={setSelectedNeighborhood}>
                <SelectTrigger>
                  <SelectValue placeholder="All Neighborhoods" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Neighborhoods</SelectItem>
                  {neighborhoods.map((city) => (
                    <SelectItem key={city} value={city}>{city}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Bedrooms</label>
              <Select value={bedrooms} onValueChange={setBedrooms}>
                <SelectTrigger>
                  <SelectValue placeholder="Any" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any</SelectItem>
                  <SelectItem value="1">1 Bedroom</SelectItem>
                  <SelectItem value="2">2 Bedrooms</SelectItem>
                  <SelectItem value="3">3 Bedrooms</SelectItem>
                  <SelectItem value="4">4 Bedrooms</SelectItem>
                  <SelectItem value="5">5+ Bedrooms</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Price Range</label>
              <Select value={priceRange} onValueChange={setPriceRange}>
                <SelectTrigger>
                  <SelectValue placeholder="All Prices" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Prices</SelectItem>
                  <SelectItem value="0-500000">Under $500K</SelectItem>
                  <SelectItem value="500000-1000000">$500K - $1M</SelectItem>
                  <SelectItem value="1000000-2000000">$1M - $2M</SelectItem>
                  <SelectItem value="2000000-5000000">$2M - $5M</SelectItem>
                  <SelectItem value="5000000">Over $5M</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {(selectedNeighborhood !== "all" || priceRange !== "all" || bedrooms !== "all") && (
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedNeighborhood("all");
                  setPriceRange("all");
                  setBedrooms("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
        </Card>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading properties...</p>
          </div>
        ) : filteredProperties.length > 0 ? (
          <>
            <p className="text-sm text-muted-foreground mb-6">
              Showing {filteredProperties.length} {filteredProperties.length === 1 ? 'property' : 'properties'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {filteredProperties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          </>
        ) : (
          <Card className="p-8 md:p-12 text-center border-card-border">
            <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">No properties found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your filters to see more results
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedNeighborhood("all");
                setPriceRange("all");
                setBedrooms("all");
              }}
            >
              Clear All Filters
            </Button>
          </Card>
        )}
      </div>
    </section>
  );
}
