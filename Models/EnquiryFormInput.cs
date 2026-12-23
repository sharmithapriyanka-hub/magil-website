using System.ComponentModel.DataAnnotations;

namespace MagilWeb.Models;

public sealed class EnquiryFormInput
{
    [Required(ErrorMessage = "Name is required.")]
    [Display(Name = "Name")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Company name is required.")]
    [Display(Name = "Company")]
    public string Company { get; set; } = string.Empty;

    [Required(ErrorMessage = "Valid email address is required.")]
    [EmailAddress(ErrorMessage = "Please enter a valid email address.")]
    [Display(Name = "Email")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone or WhatsApp number is required.")]
    [Display(Name = "Phone / WhatsApp")]
    public string Phone { get; set; } = string.Empty;

    [Required(ErrorMessage = "Destination country is required.")]
    [Display(Name = "Destination Country")]
    public string DestinationCountry { get; set; } = string.Empty;

    [Required(ErrorMessage = "Please select a product category.")]
    [Display(Name = "Product Category")]
    public string ProductCategory { get; set; } = string.Empty;

    [Required(ErrorMessage = "Please select an estimated order volume.")]
    [Display(Name = "Required Quantity")]
    public string RequiredQuantity { get; set; } = string.Empty;

    [Display(Name = "Message")]
    public string? Message { get; set; }
}
