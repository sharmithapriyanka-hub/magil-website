using MagilWeb.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddRazorPages(options =>
{
    options.Conventions.AddPageRoute("/Index", "index.html");
    options.Conventions.AddPageRoute("/Products", "products.html");
    options.Conventions.AddPageRoute("/Product", "product.html");
});

builder.Services.AddSingleton<IProductCatalogService, ProductCatalogService>();

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    app.UseHsts();
}

app.UseStaticFiles();
app.UseRouting();
app.MapRazorPages();

app.Run();
