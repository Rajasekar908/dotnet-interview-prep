import { CustomVisualizerConfig } from "@/types/interview";

export const QUESTION_CUSTOM_VISUALIZERS: Record<string, CustomVisualizerConfig> = {
  "q-use-vs-run-vs-map": {
    title: "Use() vs Run() vs Map() Pipeline Branching",
    codeTitle: "Program.cs",
    code: `app.Map("/health", healthApp =>
{
    healthApp.Run(async ctx => await ctx.Response.WriteAsync("Healthy"));
});

app.Use(async (ctx, next) =>
{
    ctx.Response.Headers.Append("X-App", "DotNetPrep");
    await next(); // Calls next middleware
});

app.Run(async ctx => await ctx.Response.WriteAsync("End"));`,
    nodes: [
      { id: "map-check", label: "app.Map('/health')", subtitle: "Branch if path matches" },
      { id: "use-mw", label: "app.Use()", subtitle: "Chainable via await next()" },
      { id: "run-term", label: "app.Run()", subtitle: "Terminal (always short-circuits)" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "map-check",
        highlightedCodeLines: [1, 2, 3, 4],
        durationMs: 2100,
        flowDirection: "request",
        captionEn: "app.Map('/health') branches the pipeline into an isolated sub-pipeline when the URL starts with /health.",
        captionTanglish: "URL '/health'-la start aana app.Map() pipeline-ai thaniyaa branch panni anuppidum.",
      },
      {
        stepIndex: 1,
        activeNodeId: "use-mw",
        highlightedCodeLines: [6, 7, 8, 9, 10],
        durationMs: 2100,
        flowDirection: "request",
        captionEn: "app.Use() adds a response header and calls await next() to pass execution downstream.",
        captionTanglish: "app.Use() header add pannittu 'await next()' call panni adutha middleware-ku pogum.",
      },
      {
        stepIndex: 2,
        activeNodeId: "run-term",
        highlightedCodeLines: [12],
        durationMs: 2100,
        flowDirection: "short-circuit",
        captionEn: "app.Run() has no 'next' delegate—it terminates the pipeline and sends the response back.",
        captionTanglish: "app.Run()-la 'next' illa—idhu terminal middleware, pipeline-ai angeye mudichidum!",
      },
    ],
  },
  "q-conventional-vs-attribute-routing": {
    title: "Conventional vs Attribute vs Minimal API Routing",
    codeTitle: "RoutingModes.cs",
    code: `// 1. Conventional (MVC)
app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}");

// 2. Attribute Routing (REST API)
[Route("api/v1/[controller]")]
public class ProductsController : ControllerBase { }

// 3. Minimal API (Lightweight)
app.MapGet("/api/v1/health", () => Results.Ok("OK"));`,
    nodes: [
      { id: "conventional", label: "Conventional Routing", subtitle: "{controller}/{action}/{id?}" },
      { id: "attribute", label: "Attribute Routing", subtitle: "[Route] & [HttpGet] on Controllers" },
      { id: "minimal", label: "Minimal API", subtitle: "app.MapGet() lambda delegate" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "conventional",
        highlightedCodeLines: [1, 2],
        durationMs: 2000,
        flowDirection: "request",
        captionEn: "Conventional Routing defines a single centralized URL pattern for MVC controllers and Razor views.",
        captionTanglish: "Conventional Routing Program.cs-la ore common pattern vachi MVC views-ai route pannum.",
      },
      {
        stepIndex: 1,
        activeNodeId: "attribute",
        highlightedCodeLines: [4, 5, 6],
        durationMs: 2000,
        flowDirection: "request",
        captionEn: "Attribute Routing places [Route] and [HttpGet] directly on Web API controllers for explicit REST URLs.",
        captionTanglish: "Attribute Routing REST APIs-la controller & action mela direct-aa route attributes podum.",
      },
      {
        stepIndex: 2,
        activeNodeId: "minimal",
        highlightedCodeLines: [8, 9],
        durationMs: 2000,
        flowDirection: "response",
        captionEn: "Minimal APIs skip ControllerBase instantiation altogether for faster, low-allocation microservices.",
        captionTanglish: "Minimal API controller class illaama direct lambda run panni ultra-fast performance tharum.",
      },
    ],
  },
  "q-captive-dependency": {
    title: "Captive Dependency Bug & IServiceScopeFactory Fix",
    codeTitle: "BackgroundSyncService.cs",
    code: `// BAD: public MySingleton(AppDbContext db) -> Captive Dependency!

// GOOD: Inject IServiceScopeFactory in Singleton
public class BackgroundSyncService(IServiceScopeFactory scopeFactory)
{
    public async Task SyncAsync()
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.SaveChangesAsync();
    }
}`,
    nodes: [
      { id: "singleton", label: "Singleton Service", subtitle: "Lives for entire App lifetime" },
      { id: "bad-capture", label: "Direct Scoped DbContext", subtitle: "BUG: Captured & never disposed!" },
      { id: "scope-factory", label: "IServiceScopeFactory.CreateScope()", subtitle: "FIX: Temporary scope created & disposed" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "singleton",
        highlightedCodeLines: [4],
        durationMs: 2000,
        flowDirection: "request",
        captionEn: "A Singleton or BackgroundService stays alive for the entire lifetime of the application.",
        captionTanglish: "Oru Singleton or BackgroundService app full-aa uyiroda irukkum.",
      },
      {
        stepIndex: 1,
        activeNodeId: "bad-capture",
        highlightedCodeLines: [1],
        durationMs: 2300,
        flowDirection: "short-circuit",
        captionEn: "Injecting Scoped DbContext directly traps it inside the Singleton—ValidateScopes throws in Dev!",
        captionTanglish: "Scoped DbContext-ai direct-aa inject panna adhu dispose aagaama maattikkum—Dev-la error varum!",
      },
      {
        stepIndex: 2,
        activeNodeId: "scope-factory",
        highlightedCodeLines: [8, 9, 10],
        durationMs: 2300,
        flowDirection: "response",
        captionEn: "Using IServiceScopeFactory.CreateScope() resolves a fresh DbContext and disposes it cleanly in 'using'.",
        captionTanglish: "IServiceScopeFactory.CreateScope() use panna pudhu DbContext kedaichi work mudinja udane dispose aagum.",
      },
    ],
  },
  "q-async-await-configureawait": {
    title: "Async/Await ThreadPool & ValueTask<T> Flow",
    codeTitle: "ProductService.cs",
    code: `public async ValueTask<Product?> GetProductAsync(int id, CancellationToken ct)
{
    if (_cache.TryGetValue(id, out Product? cached))
        return cached; // Sync hit -> zero Task allocation!

    // Thread released back to ThreadPool during DB I/O
    return await _db.Products.FindAsync(new object[] { id }, ct);
}`,
    nodes: [
      { id: "cache-hit", label: "ValueTask<T> Sync Hit", subtitle: "Zero Task heap allocation" },
      { id: "io-await", label: "await DB I/O", subtitle: "Thread returns to ThreadPool" },
      { id: "resume", label: "I/O Complete & Resume", subtitle: "Any ThreadPool thread finishes request" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "cache-hit",
        highlightedCodeLines: [1, 3, 4],
        durationMs: 2100,
        flowDirection: "response",
        captionEn: "On a cache hit, ValueTask<T> returns synchronously without allocating a Task<T> object on the Heap.",
        captionTanglish: "Cache hit aana ValueTask<T> pudhu Task object allocate pannaama udane return aagum.",
      },
      {
        stepIndex: 1,
        activeNodeId: "io-await",
        highlightedCodeLines: [7],
        durationMs: 2200,
        flowDirection: "request",
        captionEn: "On cache miss, 'await' frees the ThreadPool thread while SQL Server processes the query.",
        captionTanglish: "Cache miss aana 'await' thread-ai block pannaama ThreadPool-ku free panni vidum.",
      },
      {
        stepIndex: 2,
        activeNodeId: "resume",
        highlightedCodeLines: [7],
        durationMs: 2000,
        flowDirection: "response",
        captionEn: "With no SynchronizationContext in ASP.NET Core, any free thread resumes and returns the result.",
        captionTanglish: "ASP.NET Core-la SynchronizationContext illadhadhaala entha free thread venalum resume panni mudikkum.",
      },
    ],
  },
  "q-clr-kestrel-architecture": {
    title: "Reverse Proxy (Nginx/IIS) + Kestrel Architecture",
    codeTitle: "Program.cs",
    code: `var builder = WebApplication.CreateBuilder(args);

builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxConcurrentConnections = 1000;
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024;
});`,
    nodes: [
      { id: "client", label: "Browser / Mobile Client", subtitle: "HTTPS :443" },
      { id: "proxy", label: "Reverse Proxy (Nginx / IIS)", subtitle: "TLS, Load Balancing, Rate Limit" },
      { id: "kestrel", label: "Kestrel Web Server", subtitle: "Cross-platform .NET HTTP Engine" },
      { id: "clr", label: ".NET Core App & CLR", subtitle: "Middleware + Controllers" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "client",
        highlightedCodeLines: [1],
        durationMs: 1700,
        flowDirection: "request",
        captionEn: "Client sends HTTPS request on port 443.",
        captionTanglish: "Client port 443-la HTTPS request anuppudhu.",
      },
      {
        stepIndex: 1,
        activeNodeId: "proxy",
        highlightedCodeLines: [1],
        durationMs: 2100,
        flowDirection: "request",
        captionEn: "Nginx/IIS handles SSL termination, load balancing, and edge protection before forwarding.",
        captionTanglish: "Nginx/IIS SSL termination, load balancing & edge security handle panni forward pannudhu.",
      },
      {
        stepIndex: 2,
        activeNodeId: "kestrel",
        highlightedCodeLines: [3, 5, 6],
        durationMs: 2100,
        flowDirection: "request",
        captionEn: "Kestrel receives the HTTP request, enforces connection/body limits, and builds HttpContext.",
        captionTanglish: "Kestrel request-ai vaangi connection limits check panni HttpContext create pannudhu.",
      },
      {
        stepIndex: 3,
        activeNodeId: "clr",
        highlightedCodeLines: [1],
        durationMs: 2000,
        flowDirection: "response",
        captionEn: ".NET CLR runs your Middleware & Endpoint and Kestrel streams the response back.",
        captionTanglish: ".NET CLR Middleware & Endpoint-ai run panni response-ai thiruppi anuppudhu.",
      },
    ],
  },
  "q-options-pattern": {
    title: "IOptions vs IOptionsSnapshot vs IOptionsMonitor",
    codeTitle: "OptionsDemo.cs",
    code: `builder.Services.AddOptions<JwtSettings>()
    .BindConfiguration("Jwt")
    .ValidateDataAnnotations()
    .ValidateOnStart();

// IOptions<T>         -> Singleton (No reload)
// IOptionsSnapshot<T> -> Scoped (Reloads per request)
// IOptionsMonitor<T>  -> Singleton (Live reload + OnChange)`,
    nodes: [
      { id: "ioptions", label: "IOptions<T>", subtitle: "Singleton — static at startup" },
      { id: "snapshot", label: "IOptionsSnapshot<T>", subtitle: "Scoped — reloads per HTTP request" },
      { id: "monitor", label: "IOptionsMonitor<T>", subtitle: "Singleton — live CurrentValue + OnChange()" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "ioptions",
        highlightedCodeLines: [6],
        durationMs: 2000,
        flowDirection: "request",
        captionEn: "IOptions<T> is registered as Singleton and caches config once at startup.",
        captionTanglish: "IOptions<T> Singleton—startup-la oru vaati read pannittu file maarinaalum update aagadhu.",
      },
      {
        stepIndex: 1,
        activeNodeId: "snapshot",
        highlightedCodeLines: [7],
        durationMs: 2100,
        flowDirection: "request",
        captionEn: "IOptionsSnapshot<T> is Scoped—it picks up appsettings.json changes on every new HTTP request.",
        captionTanglish: "IOptionsSnapshot<T> Scoped—ovvoru pudhu HTTP request-kum appsettings changes-ai eduthukkum.",
      },
      {
        stepIndex: 2,
        activeNodeId: "monitor",
        highlightedCodeLines: [8],
        durationMs: 2200,
        flowDirection: "response",
        captionEn: "IOptionsMonitor<T> works inside Singletons and notifies listeners immediately via OnChange().",
        captionTanglish: "IOptionsMonitor<T> Singleton-kullaye live reload & OnChange() notification tharum!",
      },
    ],
  },
  "q-efcore-n-plus-one-tracking": {
    title: "EF Core IQueryable, AsNoTracking() & SplitQuery",
    codeTitle: "OrderQuery.cs",
    code: `var orders = await _db.Orders
    .AsNoTracking()            // 1. Skip Change Tracker
    .Where(o => o.Total > 100) // 2. Runs in SQL (IQueryable)
    .Include(o => o.Items)     // 3. Prevents N+1 queries
    .AsSplitQuery()            // 4. Avoids Cartesian explosion
    .ToListAsync(ct);`,
    nodes: [
      { id: "notrack", label: "AsNoTracking()", subtitle: "Disables Change Tracker snapshots" },
      { id: "iqueryable", label: "IQueryable SQL Translation", subtitle: "Filters in DB, not RAM" },
      { id: "split", label: "Include() + AsSplitQuery()", subtitle: "Prevents N+1 & Cartesian explosion" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "notrack",
        highlightedCodeLines: [2],
        durationMs: 2000,
        flowDirection: "request",
        captionEn: "AsNoTracking() skips creating Change Tracker snapshots for read-only endpoints, saving memory.",
        captionTanglish: "AsNoTracking() read-only queries-ku Change Tracker off panni RAM & CPU save pannum.",
      },
      {
        stepIndex: 1,
        activeNodeId: "iqueryable",
        highlightedCodeLines: [3],
        durationMs: 2100,
        flowDirection: "request",
        captionEn: "IQueryable<T> translates .Where() into SQL WHERE so filtering happens on the database server.",
        captionTanglish: "IQueryable<T> .Where()-ai SQL query-aa maathi DB server-laye filter pannum.",
      },
      {
        stepIndex: 2,
        activeNodeId: "split",
        highlightedCodeLines: [4, 5, 6],
        durationMs: 2200,
        flowDirection: "response",
        captionEn: "Include() prevents N+1 queries while AsSplitQuery() avoids duplicate parent rows across joins.",
        captionTanglish: "Include() N+1 problem thadukkum, AsSplitQuery() join-la duplicate data varama paathukkum.",
      },
    ],
  },
  "q-security-jwt-cors-csrf": {
    title: "Security Pipeline: CORS, JWT Auth & CSRF",
    codeTitle: "SecurityPipeline.cs",
    code: `app.UseRouting();
app.UseCors("Frontend");   // 1. Must be before AuthN/AuthZ
app.UseAuthentication();   // 2. Validates Bearer JWT
app.UseAuthorization();    // 3. Checks [Authorize] roles`,
    nodes: [
      { id: "cors", label: "app.UseCors()", subtitle: "Checks Allowed Origins (Browser policy)" },
      { id: "jwt", label: "JWT Bearer Auth", subtitle: "Stateless header -> Immune to CSRF" },
      { id: "cookie", label: "Cookie Auth + CSRF", subtitle: "Auto-sent by browser -> Needs AntiForgery" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "cors",
        highlightedCodeLines: [1, 2],
        durationMs: 2100,
        flowDirection: "request",
        captionEn: "UseCors() runs after UseRouting() and before Authentication so preflight OPTIONS requests succeed.",
        captionTanglish: "UseCors() UseRouting()-ku apram, Auth-ku munnadi vandha dhaan preflight OPTIONS pass aagum.",
      },
      {
        stepIndex: 1,
        activeNodeId: "jwt",
        highlightedCodeLines: [3],
        durationMs: 2100,
        flowDirection: "request",
        captionEn: "JWT sent in Authorization: Bearer header is stateless and naturally immune to CSRF attacks.",
        captionTanglish: "JWT Bearer header-la pogum—stateless, browser auto-send pannaadhadhaala CSRF varadhu.",
      },
      {
        stepIndex: 2,
        activeNodeId: "cookie",
        highlightedCodeLines: [4],
        durationMs: 2100,
        flowDirection: "response",
        captionEn: "Cookie-based auth is auto-sent by browsers, so always pair it with SameSite and CSRF tokens.",
        captionTanglish: "Cookie auth browser automatic-aa anuppuradhaala SameSite + Anti-Forgery CSRF token venum.",
      },
    ],
  },
  "q-caching-performance": {
    title: "Caching Tiers & HybridCache Stampede Protection",
    codeTitle: "CachingEndpoints.cs",
    code: `builder.Services.AddOutputCache();
app.UseOutputCache();

app.MapGet("/api/v1/catalog", async (AppDbContext db) =>
    await db.Products.AsNoTracking().ToListAsync())
    .CacheOutput(p => p.Expire(TimeSpan.FromMinutes(5)));`,
    nodes: [
      { id: "l1", label: "IMemoryCache (L1)", subtitle: "Single-server RAM (Fastest)" },
      { id: "l2", label: "IDistributedCache / Redis (L2)", subtitle: "Shared across all pods" },
      { id: "hybrid", label: "HybridCache & OutputCache", subtitle: "L1+L2 + Stampede Protection" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "l1",
        highlightedCodeLines: [1],
        durationMs: 2000,
        flowDirection: "request",
        captionEn: "IMemoryCache stores objects in local server RAM—ultra fast, but isolated per server instance.",
        captionTanglish: "IMemoryCache single server RAM-la store pannum—romba fast, aana multi-server-la share aagadhu.",
      },
      {
        stepIndex: 1,
        activeNodeId: "l2",
        highlightedCodeLines: [2],
        durationMs: 2000,
        flowDirection: "request",
        captionEn: "IDistributedCache (Redis) shares serialized cache entries across multiple Kubernetes pods.",
        captionTanglish: "Redis (IDistributedCache) ellaa server pods-kum common shared cache-aa irukkum.",
      },
      {
        stepIndex: 2,
        activeNodeId: "hybrid",
        highlightedCodeLines: [4, 5, 6],
        durationMs: 2200,
        flowDirection: "response",
        captionEn: "OutputCache caches HTTP responses at middleware, while HybridCache prevents concurrent cache stampedes.",
        captionTanglish: "OutputCache response-aiye cache pannum; HybridCache 1000 requests ore time DB hit panradhai thadukkum.",
      },
    ],
  },
  "q-csharp-string-stringbuilder-record": {
    title: "string Immutability vs StringBuilder vs record",
    codeTitle: "RecordsAndStrings.cs",
    code: `public record OrderDto(int Id, decimal Total);

var a = new OrderDto(1, 500m);
var b = a with { Total = 750m }; // Non-destructive mutation
bool same = a == new OrderDto(1, 500m); // true (Value equality)`,
    nodes: [
      { id: "string-immut", label: "Immutable string", subtitle: "+= allocates new Heap string each time" },
      { id: "sb", label: "StringBuilder", subtitle: "Mutable char buffer (O(1) append)" },
      { id: "record", label: "C# record", subtitle: "Value equality + 'with' expression" },
    ],
    steps: [
      {
        stepIndex: 0,
        activeNodeId: "string-immut",
        highlightedCodeLines: [1],
        durationMs: 2000,
        flowDirection: "short-circuit",
        captionEn: "String concatenation in a loop creates a new string on the Heap every iteration, increasing GC pressure.",
        captionTanglish: "Loop-la string += potta ovvoru vaatiyum pudhu Heap string create aagi memory waste aagum.",
      },
      {
        stepIndex: 1,
        activeNodeId: "sb",
        highlightedCodeLines: [1],
        durationMs: 2000,
        flowDirection: "request",
        captionEn: "StringBuilder reuses an internal char buffer, avoiding intermediate allocations.",
        captionTanglish: "StringBuilder internal buffer vachi modify panradhaala loop concatenation super fast.",
      },
      {
        stepIndex: 2,
        activeNodeId: "record",
        highlightedCodeLines: [1, 3, 4, 5],
        durationMs: 2200,
        flowDirection: "response",
        captionEn: "C# records give immutable DTOs with built-in value equality (==) and 'with' cloning.",
        captionTanglish: "record DTOs-ku built-in value equality (==) apram 'with' non-destructive copy tharum!",
      },
    ],
  },
};
