using MagilWeb.Models;
using MagilWeb.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;

namespace MagilWeb.Pages;

public class IndexModel : PageModel
{
    private readonly IProductCatalogService _catalog;
    private readonly ILogger<IndexModel> _logger;

    public IndexModel(IProductCatalogService catalog, ILogger<IndexModel> logger)
    {
        _catalog = catalog;
        _logger = logger;
    }

    public IReadOnlyList<ExportProduct> Products { get; private set; } = [];

    [BindProperty]
    public EnquiryFormInput Enquiry { get; set; } = new();

    public string? StatusMessage { get; private set; }
    public bool StatusIsError { get; private set; }

    public void OnGet(string? quote = null, string? category = null)
    {
        Products = _catalog.GetAllProducts();

        var resolvedCategory = _catalog.ResolveCategoryNameFromSlug(category);
        if (!string.IsNullOrWhiteSpace(resolvedCategory))
        {
            Enquiry.ProductCategory = resolvedCategory;
        }

        if (!string.IsNullOrWhiteSpace(quote))
        {
            Enquiry.Message = $"Product of interest: {quote}";
        }
    }

    public IActionResult OnPost()
    {
        Products = _catalog.GetAllProducts();

        if (!ModelState.IsValid)
        {
            StatusIsError = true;
            StatusMessage = "Please fill in all required fields with a valid email address before submitting.";
            return Page();
        }

        _logger.LogInformation(
            "Export quote request received from {Name} ({Company}) for {Category} ({Quantity}) -> {Country}",
            Enquiry.Name,
            Enquiry.Company,
            Enquiry.ProductCategory,
            Enquiry.RequiredQuantity,
            Enquiry.DestinationCountry
        );

        StatusIsError = false;
        StatusMessage =
            $"Thank you, {Enquiry.Name} ({Enquiry.Company}). Your export quote request for {Enquiry.ProductCategory} ({Enquiry.RequiredQuantity}) " +
            $"to {Enquiry.DestinationCountry} has been recorded—our India export desk will respond shortly.";

        ModelState.Clear();
        Enquiry = new EnquiryFormInput();
        return Page();
    }

    public IActionResult OnPostSubmitQuote()
    {
        if (!ModelState.IsValid)
        {
            return new JsonResult(new
            {
                ok = false,
                message = "Please fill in all required fields with a valid email address before submitting."
            })
            {
                StatusCode = 400
            };
        }

        _logger.LogInformation(
            "AJAX export quote request from {Name} ({Company}) for {Category} ({Quantity}) -> {Country}",
            Enquiry.Name,
            Enquiry.Company,
            Enquiry.ProductCategory,
            Enquiry.RequiredQuantity,
            Enquiry.DestinationCountry
        );

        var confirmation =
            $"Thank you, {Enquiry.Name} ({Enquiry.Company}). Your export quote request for {Enquiry.ProductCategory} ({Enquiry.RequiredQuantity}) " +
            $"to {Enquiry.DestinationCountry} has been recorded—our India export desk will respond shortly.";

        return new JsonResult(new { ok = true, message = confirmation });
    }
}
