import { Question, Topic } from "@/types/interview";
import { QUESTION_CUSTOM_VISUALIZERS } from "./questionVisualizers";

export const ALL_TOPICS: Topic[] = [
  ".NET Core Architecture & CLR/Kestrel",
  "Middleware Pipeline & Short-Circuiting",
  "Routing (Conventional, Attribute, Endpoint Routing)",
  "Dependency Injection (Transient, Scoped, Singleton, Captive Dependency)",
  "Configuration, Options Pattern & Logging",
  "Entity Framework Core & LINQ",
  "Async/Await, Tasks & Concurrency",
  "Security (JWT, OAuth, CORS, CSRF)",
  "Performance, Caching & Minimal APIs",
  "C# Fundamentals & Memory (Value/Ref, Boxing, Span, GC)",
  "OOPs & SOLID Design Principles",
  "Design Patterns (Repository, Factory, Strategy, CQRS)",
];

export const STARTER_QUESTIONS: Question[] = [
  {
    id: "q-middleware-pipeline",
    topic: "Middleware Pipeline & Short-Circuiting",
    difficulty: "Beginner",
    title: "How does the ASP.NET Core Middleware Pipeline work?",
    questionEn:
      "Explain the ASP.NET Core request middleware pipeline, the importance of middleware order, and how short-circuiting works.",
    questionTanglish:
      "ASP.NET Core middleware pipeline eppadi work aagudhu? Middleware order yen mukkiyam, apram short-circuiting-na enna?",
    answerEn:
      "In ASP.NET Core, the middleware pipeline is a sequence of delegates arranged in a Russian-doll (onion) model. Every incoming HTTP request passes through each middleware in the exact order they are registered in Program.cs via app.Use*(). Each middleware can perform work before calling await next(context) to pass control to the next component, and also perform work after next(context) returns as the response travels back in reverse order. Short-circuiting happens when a middleware decides NOT to call next(context) (for example, returning 401 Unauthorized in Authentication or serving a cached response) and immediately sends the response back up the pipeline.",
    answerTanglish:
      "Middleware-nguradhu oru HTTP request pipeline component. Idhu oru onion (vengayam) maari layer-by-layer-aa irukkum. Program.cs-la namma app.Use*() podura exact order-la dhaan request ulla pogum. Ovvoru middleware-um 'await next(context)' call panradhukku munnadi (request phase) work pannalam, adhe maari next() mudinji thirumbi varum bodhu (response phase) reverse order-la work pannalam. Oru middleware 'next(context)'-ai call pannaama angeye response-ai thiruppi anupichiduchuna (e.g., 401 Unauthorized), adha dhaan Short-Circuiting-nu solrom.",
    codeSnippet: `var app = builder.Build();

app.UseExceptionHandler("/error"); // 1. Catches downstream exceptions
app.UseHttpsRedirection();         // 2. Redirects HTTP -> HTTPS
app.UseRouting();                  // 3. Matches route to endpoint
app.UseAuthentication();           // 4. Validates user identity (JWT/Cookie)
app.UseAuthorization();            // 5. Checks roles/policies (can short-circuit 401/403)

app.Use(async (context, next) => { // 6. Custom Middleware
    // Request logic before next
    await next(context);
    // Response logic after next
});

app.MapControllers();              // 7. Terminal Endpoint`,
    keyTakeawaysEn: [
      "Order in Program.cs is critical: ExceptionHandler first, then HTTPS, Routing, AuthN, AuthZ, Custom, Endpoints.",
      "app.Use() chains to the next delegate; app.Run() is terminal and always short-circuits.",
      "Short-circuiting skips downstream middlewares and saves CPU/DB work on invalid requests.",
    ],
    keyTakeawaysTanglish: [
      "Program.cs-la order romba mukkiyam: ExceptionHandler first, apram HTTPS, Routing, AuthN, AuthZ, Custom, Endpoints.",
      "app.Use() adutha middleware-ku anuppum; app.Run() terminal middleware, adhu next-ku pogaadhu.",
      "Short-circuiting pannumbodhu invalid requests endpoint varaikkum pogaama fast-aa return aagum.",
    ],
    visualizerId: "middleware",
  },
  {
    id: "q-use-vs-run-vs-map",
    topic: "Middleware Pipeline & Short-Circuiting",
    difficulty: "Beginner",
    title: "Use() vs Run() vs Map() in Middleware Registration",
    questionEn:
      "What is the difference between app.Use(), app.Run(), and app.Map() when configuring the request pipeline?",
    questionTanglish:
      "Request pipeline configure pannumbodhu app.Use(), app.Run(), apram app.Map() idhukku ellam enna difference?",
    answerEn:
      "app.Use() registers an inline middleware that receives both HttpContext and a RequestDelegate (next), allowing it to pass execution to the next middleware. app.Run() registers a terminal middleware that only receives HttpContext—it never calls next() and always terminates (short-circuits) the pipeline. app.Map() branches the pipeline based on a request path prefix (e.g., '/health' or '/admin'), creating an isolated sub-pipeline for matching paths.",
    answerTanglish:
      "app.Use() use panna adutha middleware-ku 'next()' vazhiya request-ai pass panna mudiyum. Aana app.Run() oru terminal middleware—adhukku 'next' parameter-eh kidayadhu, so adhu pipeline-ai angeye stop pannidum. app.Map() vandhu oru specific URL path prefix (example: '/admin' or '/health') match aagumbodhu pipeline-ai thaniyaa branch panni run panna use aagum.",
    codeSnippet: `// Branches pipeline for /health
app.Map("/health", healthApp =>
{
    healthApp.Run(async ctx => await ctx.Response.WriteAsync("Healthy"));
});

// Chains to next middleware
app.Use(async (ctx, next) =>
{
    ctx.Response.Headers.Append("X-App", "DotNetPrep");
    await next();
});

// Terminal middleware - anything after this won't run
app.Run(async ctx => await ctx.Response.WriteAsync("End of pipeline"));`,
    keyTakeawaysEn: [
      "Use() = chainable middleware (calls next).",
      "Run() = terminal middleware (always short-circuits).",
      "Map() / MapWhen() = conditional pipeline branching.",
    ],
    keyTakeawaysTanglish: [
      "Use() = next() call panni adutha step-ku pogum.",
      "Run() = last stop, pipeline angeye mudiyum.",
      "Map() = path match aana thani branch pipeline create pannum.",
    ],
    visualizerId: "middleware",
  },
  {
    id: "q-endpoint-routing",
    topic: "Routing (Conventional, Attribute, Endpoint Routing)",
    difficulty: "Intermediate",
    title: "Endpoint Routing: UseRouting() vs UseEndpoints()",
    questionEn:
      "How does Endpoint Routing work in ASP.NET Core, and why are UseRouting() and UseEndpoints() separated?",
    questionTanglish:
      "ASP.NET Core-la Endpoint Routing eppadi work aagudhu? UseRouting()-aiyum UseEndpoints()-aiyum yen thani thaniyaa pirichirukaanga?",
    answerEn:
      "Endpoint Routing splits route matching from endpoint execution. app.UseRouting() inspects the incoming URL and HTTP method, matches it against the route table, extracts route parameters (like {id:int}), and attaches the selected Endpoint (including its metadata like [Authorize] or [AllowAnonymous]) to HttpContext. Because this happens BEFORE UseAuthentication() and UseAuthorization(), auth middleware can inspect endpoint metadata and enforce policies before the controller action or Minimal API delegate actually executes at MapControllers()/UseEndpoints().",
    answerTanglish:
      "Endpoint Routing route matching-aiyum execution-aiyum pirikkudhu. First, app.UseRouting() incoming URL-aiyum HTTP method-aiyum check panni endha endpoint match aagudhu-nu kandupudichi, route parameters ({id:int} maari) extract panni HttpContext-la attach pannidum. Idhu UseAuthentication() & UseAuthorization()-ku munnadi nadakuradhaala, auth middleware-ku endha endpoint-ku request pogudhu, adhukku [Authorize] irukkaa-nu munnadiye theriyum. Last-la dhaan endpoint execute aagum.",
    codeSnippet: `app.UseRouting();         // Matches URL -> Endpoint + metadata attached

app.UseAuthentication();  // Reads user identity
app.UseAuthorization();   // Inspects endpoint [Authorize] metadata!

// Attribute & Minimal API endpoints execute here
app.MapGet("/api/v1/products/{id:int}", (int id, bool includeReviews = false) =>
{
    return Results.Ok(new { Id = id, IncludeReviews = includeReviews });
});`,
    keyTakeawaysEn: [
      "UseRouting() resolves the Endpoint early so downstream middleware (like Authorization/CORS) can read endpoint metadata.",
      "Route constraints like {id:int} prevent non-integer values from matching.",
      "In .NET 6+, WebApplication automatically wires UseRouting() and UseEndpoints() unless you explicitly customize order.",
    ],
    keyTakeawaysTanglish: [
      "UseRouting() munnadiye endpoint-ai select panradhaala Authorization middleware-ala metadata read panna mudiyudhu.",
      "{id:int} maari route constraints invalid types-ai filter pannum.",
      ".NET 6+ Minimal hosting-la WebApplication automatic-aa idha wire pannum, aana custom order venumna explicit-aa podalam.",
    ],
    visualizerId: "routing",
  },
  {
    id: "q-conventional-vs-attribute-routing",
    topic: "Routing (Conventional, Attribute, Endpoint Routing)",
    difficulty: "Beginner",
    title: "Conventional Routing vs Attribute Routing vs Minimal APIs",
    questionEn:
      "Compare Conventional Routing, Attribute Routing, and Minimal APIs in ASP.NET Core. When should you use each?",
    questionTanglish:
      "Conventional Routing, Attribute Routing, apram Minimal APIs—idhu moonukkum enna difference? Edha eppo use pannanum?",
    answerEn:
      "Conventional Routing defines URL patterns centrally in Program.cs (e.g., {controller=Home}/{action=Index}/{id?}), which is great for traditional MVC web apps with HTML views. Attribute Routing places [Route], [HttpGet], etc. directly on controllers and actions, giving fine-grained RESTful URL control for Web APIs. Minimal APIs (app.MapGet, app.MapPost) skip controller overhead entirely, offering concise lambda/method-group endpoints with lower memory allocations and faster startup for microservices.",
    answerTanglish:
      "Conventional Routing-la Program.cs-la oru common pattern ({controller}/{action}/{id?}) define pannuvom; idhu MVC views irukkura web apps-ku nalladhu. Attribute Routing-la controller & action mela [Route], [HttpGet] poduvom; REST Web APIs-ku idhu standard. Minimal APIs-la controller class-eh thevai illa—direct-aa app.MapGet() use panni fast-aa, kammi memory-la microservices build pannalam.",
    codeSnippet: `// 1. Conventional (MVC)
app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

// 2. Attribute Routing (Web API Controller)
[ApiController]
[Route("api/v1/[controller]")]
public class ProductsController : ControllerBase
{
    [HttpGet("{id:int}")]
    public IActionResult GetById(int id) => Ok(new { id });
}

// 3. Minimal API
app.MapGet("/api/v1/health", () => Results.Ok("OK"));`,
    keyTakeawaysEn: [
      "Conventional = centralized pattern, ideal for Razor/MVC views.",
      "Attribute = explicit per-action routes, standard for REST APIs.",
      "Minimal API = lightweight, high-performance endpoints without ControllerBase.",
    ],
    keyTakeawaysTanglish: [
      "Conventional = ore edathula pattern, MVC apps-ku best.",
      "Attribute = ovvoru action-kum explicit route, REST APIs-ku standard.",
      "Minimal API = lightweight & fast, microservices-ku super.",
    ],
    visualizerId: "routing",
  },
  {
    id: "q-di-lifetimes",
    topic: "Dependency Injection (Transient, Scoped, Singleton, Captive Dependency)",
    difficulty: "Beginner",
    title: "DI Service Lifetimes: Transient vs Scoped vs Singleton",
    questionEn:
      "Explain the three Dependency Injection lifetimes in .NET Core (Transient, Scoped, Singleton) and give a real-world example for each.",
    questionTanglish:
      ".NET Core DI-la irukkura Transient, Scoped, Singleton lifetimes-na enna? Ovvoruthukkum oru real-world example sollunga.",
    answerEn:
      "Transient services are created every single time they are requested from the DI container (ideal for lightweight, stateless helpers like validators or mappers). Scoped services are created once per client request (HTTP scope) and shared across all classes within that same request, then disposed when the request ends (ideal for EF Core DbContext and Unit of Work). Singleton services are created once for the entire application lifetime and shared across all requests and threads (ideal for configuration caches, IMemoryCache, or thread-safe clients).",
    answerTanglish:
      "Transient-na ovvoru vaati inject pannumbodhum pudhu object create aagum (example: stateless mapper or validator). Scoped-na oru HTTP request-ku ore oru object dhaan create aagum; andha request ulla irukkura ellaa services-um adhe instance-ai share pannum, request mudinjadhum dispose aagidum (example: EF Core DbContext). Singleton-na application start aagumbodhu ore vaati create aagum, ellaa requests-kum adhe instance dhaan (example: IMemoryCache, config).",
    codeSnippet: `builder.Services.AddTransient<IGuidGenerator, GuidGenerator>(); // New per injection
builder.Services.AddScoped<IOrderRepository, OrderRepository>(); // 1 per HTTP Request
builder.Services.AddSingleton<ICacheService, MemoryCacheService>(); // 1 per App Lifetime`,
    keyTakeawaysEn: [
      "Transient: New instance every time it's resolved.",
      "Scoped: One instance per HTTP request; disposed at request end.",
      "Singleton: One instance for the entire app lifetime (must be thread-safe).",
    ],
    keyTakeawaysTanglish: [
      "Transient: Ovvoru resolution-kum pudhu instance.",
      "Scoped: Oru HTTP request-ku oru instance; request mudinja udane dispose.",
      "Singleton: Full app-kum ore instance; thread-safe-aa irukkanum.",
    ],
    visualizerId: "di-lifetime",
  },
  {
    id: "q-captive-dependency",
    topic: "Dependency Injection (Transient, Scoped, Singleton, Captive Dependency)",
    difficulty: "Advanced",
    title: "What is a Captive Dependency and how does .NET prevent it?",
    questionEn:
      "What is a Captive Dependency bug in .NET Core DI, why is it dangerous, and how do you fix it?",
    questionTanglish:
      "DI-la Captive Dependency-na enna? Adhu yen dangerous, apram adha eppadi fix panradhu?",
    answerEn:
      "A Captive Dependency occurs when a longer-lived service (like a Singleton) directly injects a shorter-lived service (like a Scoped DbContext). Because the Singleton lives forever, it 'captures' the Scoped service and keeps it alive beyond its intended HTTP request lifetime—causing stale data, memory leaks, and thread-safety crashes in DbContext. In Development mode, .NET Core's default ServiceProvider enables ValidateScopes = true, throwing an InvalidOperationException at startup. To fix it, inject IServiceScopeFactory into the Singleton and create a temporary scope when needed, or make the consuming service Scoped.",
    answerTanglish:
      "Oru Singleton service ulla Scoped service-ai (like DbContext) direct-aa inject panna adha Captive Dependency-nu solluvom. Singleton app full-aa uyiroda irukkum, adhanaala adhu Scoped service-ai dispose aaga vidama pudichi vachikkum! Idhanaala memory leak, stale data, apram DbContext threading errors varum. Development mode-la .NET ValidateScopes=true vachi startup-laye error kaattum. Fix panna: Singleton-la IServiceScopeFactory inject panni 'using var scope = _scopeFactory.CreateScope()' use pannanum.",
    codeSnippet: `// BAD: Captive Dependency (Singleton capturing Scoped DbContext)
// public MySingleton(AppDbContext db) { } -> Throws in Dev!

// GOOD: Use IServiceScopeFactory inside Singleton
public class BackgroundSyncService
{
    private readonly IServiceScopeFactory _scopeFactory;
    public BackgroundSyncService(IServiceScopeFactory scopeFactory) => _scopeFactory = scopeFactory;

    public async Task SyncAsync()
    {
        using var scope = _scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.SaveChangesAsync();
    }
}`,
    keyTakeawaysEn: [
      "Never inject Scoped into Singleton directly.",
      "ValidateScopes is enabled by default in Development environment.",
      "Use IServiceScopeFactory.CreateScope() when a Singleton or BackgroundService needs a Scoped dependency.",
    ],
    keyTakeawaysTanglish: [
      "Singleton-kulla Scoped service-ai direct-aa inject panna koodadhu.",
      "Dev environment-la ValidateScopes automatic-aa idha catch pannidum.",
      "Singleton or BackgroundService-la Scoped venumna IServiceScopeFactory use pannunga.",
    ],
    visualizerId: "di-lifetime",
  },
  {
    id: "q-async-await-configureawait",
    topic: "Async/Await, Tasks & Concurrency",
    difficulty: "Intermediate",
    title: "Async/Await in ASP.NET Core: Threads, Deadlocks & Task vs ValueTask",
    questionEn:
      "How does async/await improve scalability in ASP.NET Core, is there a SynchronizationContext, and when should you use ValueTask?",
    questionTanglish:
      "ASP.NET Core-la async/await scalability-ai eppadi improve pannudhu? Inga SynchronizationContext irukkaa? ValueTask eppo use pannanum?",
    answerEn:
      "Async/await frees up ThreadPool threads while waiting on I/O (like SQL queries or HTTP calls). Instead of blocking a thread, the thread returns to the pool to serve other incoming requests; when I/O completes, any available thread resumes the method. Unlike legacy ASP.NET Framework, ASP.NET Core has NO SynchronizationContext, which eliminates classic UI/ASP.NET .Result deadlocks (though blocking with .Result still causes ThreadPool starvation!). Use ValueTask<T> instead of Task<T> on hot paths that frequently complete synchronously (e.g., reading from an in-memory cache) to avoid heap-allocating a Task object.",
    answerTanglish:
      "DB call or API call maari I/O wait pannumbodhu async/await ThreadPool thread-ai block pannaama free panni vidum—andha thread vera request-ai handle panna pogum. Pazhaya ASP.NET Framework maari illaama, ASP.NET Core-la SynchronizationContext kidayadhu, so deadlock chance kammi—aana .Result / .Wait() use panna ThreadPool starvation varum! Oru method neraya time synchronous-aa mudiyum (e.g., cache hit) na heap allocation avoid panna Task<T>-ku badhila ValueTask<T> use pannalam.",
    codeSnippet: `public async ValueTask<Product?> GetProductAsync(int id, CancellationToken ct)
{
    // Hot path: synchronous cache hit -> zero Task heap allocation
    if (_cache.TryGetValue(id, out Product? cached))
        return cached;

    // Cold path: async DB I/O frees the thread
    return await _db.Products.FindAsync(new object[] { id }, ct);
}`,
    keyTakeawaysEn: [
      "Async is for I/O scalability (freeing threads), not making a single request faster.",
      "ASP.NET Core has no SynchronizationContext, but never block on async code (.Result/.Wait()) to avoid ThreadPool starvation.",
      "Always pass CancellationToken to DB/HTTP calls; use ValueTask<T> for high-frequency sync-hit paths.",
    ],
    keyTakeawaysTanglish: [
      "Async thread-ai free panni scalability tharum, single request speed-ai illa.",
      "ASP.NET Core-la SynchronizationContext illa, aanalum .Result use panna ThreadPool starve aagum.",
      "CancellationToken pass pannunga; cache-heavy hot paths-la ValueTask<T> podunga.",
    ],
  },
  {
    id: "q-clr-kestrel-architecture",
    topic: ".NET Core Architecture & CLR/Kestrel",
    difficulty: "Beginner",
    title: "Kestrel vs Reverse Proxy (IIS/Nginx) & .NET Core Architecture",
    questionEn:
      "What is Kestrel in ASP.NET Core, and why do we still put Nginx or IIS in front of it in production?",
    questionTanglish:
      "ASP.NET Core-la Kestrel-na enna? Adhu fast web server-naalum, production-la yen Nginx or IIS munnadi vekkrom?",
    answerEn:
      "Kestrel is the cross-platform, high-performance, event-driven (libuv/Socket) web server built into ASP.NET Core. It can run standalone on Windows, Linux, and macOS. However, in production, teams often place a reverse proxy like Nginx, YARP, or IIS in front of Kestrel for defense-in-depth: terminating TLS/SSL, load balancing across multiple instances, serving static files or caching at the edge, rate limiting, and hosting multiple apps on port 80/443.",
    answerTanglish:
      "Kestrel-nguradhu ASP.NET Core koodave varra cross-platform, super-fast web server. Windows, Linux, Mac ellathulayum direct-aa run aagum. Aana production-la security & scale-kaaga Nginx or IIS maari oru Reverse Proxy munnadi poduvom—TLS termination, load balancing, rate limiting, apram ore server-la multiple apps host panna idhu romba useful.",
    codeSnippet: `var builder = WebApplication.CreateBuilder(args);

// Configure Kestrel limits directly
builder.WebHost.ConfigureKestrel(options =>
{
    options.Limits.MaxConcurrentConnections = 1000;
    options.Limits.MaxRequestBodySize = 10 * 1024 * 1024; // 10 MB
});`,
    keyTakeawaysEn: [
      "Kestrel is ASP.NET Core's built-in cross-platform HTTP/1.1, HTTP/2, HTTP/3 server.",
      "Reverse proxies add load balancing, SSL offloading, and edge security.",
      "In IIS In-Process hosting, requests run directly inside w3wp.exe without Kestrel hop.",
    ],
    keyTakeawaysTanglish: [
      "Kestrel built-in cross-platform web server (HTTP/1.1, 2, 3 support).",
      "Nginx/IIS reverse proxy load balancing & extra security tharum.",
      "IIS In-Process hosting-la Kestrel hop illaama direct w3wp.exe-la run aagum.",
    ],
  },
  {
    id: "q-options-pattern",
    topic: "Configuration, Options Pattern & Logging",
    difficulty: "Intermediate",
    title: "IOptions vs IOptionsSnapshot vs IOptionsMonitor",
    questionEn:
      "Compare IOptions<T>, IOptionsSnapshot<T>, and IOptionsMonitor<T> in the .NET Core Options Pattern.",
    questionTanglish:
      "Options Pattern-la IOptions<T>, IOptionsSnapshot<T>, apram IOptionsMonitor<T>—idhu moonukkum enna difference?",
    answerEn:
      "All three bind appsettings.json sections to strongly-typed C# classes. IOptions<T> is a Singleton—it reads config once at startup and never sees file changes. IOptionsSnapshot<T> is Scoped—it recomputes options once per HTTP request, so it picks up appsettings.json reloads on new requests. IOptionsMonitor<T> is a Singleton that supports live reload notifications via OnChange() and always returns the latest CurrentValue, making it usable inside Singletons and BackgroundServices.",
    answerTanglish:
      "Moonume appsettings.json config-ai C# class-aa bind panna use aagum. IOptions<T> Singleton—startup-la oru vaati read pannum, app run aagumbodhu file maathinaalum update aagadhu. IOptionsSnapshot<T> Scoped—ovvoru HTTP request-kum pudhu config reload-ai eduthukkum. IOptionsMonitor<T> Singleton-aa irundhaalum live reload support pannum, OnChange() event kooda tharum!",
    codeSnippet: `// Bind & validate at startup
builder.Services.AddOptions<JwtSettings>()
    .BindConfiguration("Jwt")
    .ValidateDataAnnotations()
    .ValidateOnStart();

// Inject IOptionsSnapshot<JwtSettings> in Scoped services
// Inject IOptionsMonitor<JwtSettings> in Singleton services`,
    keyTakeawaysEn: [
      "IOptions<T>: Singleton, static (no reload).",
      "IOptionsSnapshot<T>: Scoped, reloads per HTTP request.",
      "IOptionsMonitor<T>: Singleton, live reload + OnChange() callback.",
    ],
    keyTakeawaysTanglish: [
      "IOptions<T>: Singleton, reload aagadhu.",
      "IOptionsSnapshot<T>: Scoped, ovvoru request-kum reload check pannum.",
      "IOptionsMonitor<T>: Singleton + live reload support.",
    ],
  },
  {
    id: "q-efcore-n-plus-one-tracking",
    topic: "Entity Framework Core & LINQ",
    difficulty: "Intermediate",
    title: "EF Core Performance: AsNoTracking(), IQueryable vs IEnumerable & N+1",
    questionEn:
      "What is the difference between IQueryable and IEnumerable in EF Core, and how do AsNoTracking() and Split Queries optimize performance?",
    questionTanglish:
      "EF Core-la IQueryable vs IEnumerable difference enna? AsNoTracking() apram N+1 problem-ai eppadi solve panradhu?",
    answerEn:
      "IEnumerable<T> executes in memory (LINQ-to-Objects): calling .Where() after .ToList() fetches the entire table into RAM first. IQueryable<T> builds an expression tree translated into SQL, executing filtering/paging on the database server. For read-only queries, .AsNoTracking() disables EF Core's Change Tracker snapshot, cutting memory and CPU overhead. To avoid N+1 queries (1 query for parents + N queries for children), use .Include() (eager loading), projection with .Select(), or .AsSplitQuery() to avoid Cartesian explosion on multiple collections.",
    answerTanglish:
      "IEnumerable<T> memory-la filter pannum—.ToList() pottuttu .Where() potta full table RAM-ku vandhudum! IQueryable<T> SQL query-aa convert aagi database server-laye filter pannum. Read-only queries-ku .AsNoTracking() potta Change Tracker off aagi speed & memory save aagum. N+1 problem avoid panna .Include(), .Select() projection, or multiple joins-ku .AsSplitQuery() use pannanum.",
    codeSnippet: `var orders = await _db.Orders
    .AsNoTracking()                // Skip change tracking for read-only
    .Where(o => o.Total > 100)     // Runs in SQL (IQueryable)
    .Include(o => o.Items)         // Prevents N+1 lazy loading
    .AsSplitQuery()                // Avoids Cartesian explosion
    .Select(o => new OrderDto(o.Id, o.Total))
    .ToListAsync(ct);`,
    keyTakeawaysEn: [
      "Keep filters on IQueryable before materializing with ToListAsync().",
      "Use AsNoTracking() for read-only API endpoints.",
      "Use Select() projections or Include() + AsSplitQuery() to prevent N+1 and Cartesian explosion.",
    ],
    keyTakeawaysTanglish: [
      "ToListAsync()-ku munnadiye IQueryable-la Where/OrderBy podunga.",
      "Read-only endpoints-la AsNoTracking() use pannunga.",
      "N+1 thavirkka Include() or Select() projection podunga.",
    ],
  },
  {
    id: "q-security-jwt-cors-csrf",
    topic: "Security (JWT, OAuth, CORS, CSRF)",
    difficulty: "Intermediate",
    title: "JWT Authentication vs Cookie Auth, CORS & CSRF",
    questionEn:
      "How does JWT authentication differ from Cookie authentication, and when do you need CORS vs CSRF protection?",
    questionTanglish:
      "JWT auth-kum Cookie auth-kum enna difference? CORS apram CSRF protection eppo thevaipadum?",
    answerEn:
      "JWT (JSON Web Token) is stateless and sent in the Authorization: Bearer header—ideal for SPAs, mobile apps, and microservices. Because browsers don't auto-send Bearer headers on cross-site requests, JWTs in headers are naturally immune to CSRF (though vulnerable to XSS if stored in localStorage). Cookie authentication is auto-attached by browsers on every request, so it requires Anti-Forgery (CSRF) tokens and SameSite=Strict/Lax. CORS (Cross-Origin Resource Sharing) is a browser security policy controlling which frontend origins can read responses from your API—configured via app.UseCors() before UseAuthorization().",
    answerTanglish:
      "JWT stateless-aa Authorization: Bearer header-la pogum—mobile apps & microservices-ku super. Browser automatic-aa header anuppaadhadhaala CSRF attack varadhu (aana localStorage-la vacha XSS risk irukku). Cookie auth-la browser ovvoru request-kum cookie anuppum, adhanaala CSRF token & SameSite venum. CORS-nguradhu vera domain frontend unga API response-ai read panna allow panra browser rule.",
    codeSnippet: `builder.Services.AddCors(opt =>
    opt.AddPolicy("Frontend", p =>
        p.WithOrigins("https://app.example.com")
         .AllowAnyHeader()
         .AllowAnyMethod()));

// Pipeline order: Routing -> Cors -> Authentication -> Authorization
app.UseRouting();
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();`,
    keyTakeawaysEn: [
      "JWT in Authorization header: stateless, immune to CSRF, watch out for XSS.",
      "Cookies: need SameSite + CSRF tokens.",
      "UseCors() must come after UseRouting() and before UseAuthentication()/UseAuthorization().",
    ],
    keyTakeawaysTanglish: [
      "JWT header-la pogum: stateless, CSRF varadhu, XSS-ku care pannanum.",
      "Cookies-ku SameSite + Anti-Forgery CSRF token venum.",
      "UseCors() UseRouting()-ku apram, UseAuthorization()-ku munnadi varanum.",
    ],
  },
  {
    id: "q-caching-performance",
    topic: "Performance, Caching & Minimal APIs",
    difficulty: "Advanced",
    title: "IMemoryCache vs IDistributedCache vs HybridCache & Output Caching",
    questionEn:
      "Compare IMemoryCache, IDistributedCache (Redis), Output Caching, and .NET 9's HybridCache. What is cache stampede?",
    questionTanglish:
      "IMemoryCache, IDistributedCache (Redis), Output Caching, apram HybridCache—idhellam eppadi differentiate panradhu? Cache stampede-na enna?",
    answerEn:
      "IMemoryCache stores objects in the single server's RAM—ultra-fast, but not shared across multiple pods/instances. IDistributedCache (e.g., Redis) shares serialized data across all instances, surviving app restarts. Output Caching (introduced in .NET 7) caches full HTTP responses in middleware, bypassing endpoints completely. HybridCache (.NET 9) combines L1 (in-memory) + L2 (distributed) with built-in stampede protection—preventing 1,000 concurrent requests from all hitting the DB simultaneously when a cache key expires.",
    answerTanglish:
      "IMemoryCache ore server RAM-la store pannum—romba fast, aana multi-server pods-la share aagadhu. IDistributedCache (Redis) ellaa servers-kum common-aa irukkum. Output Caching full HTTP response-aiye middleware level-la cache pannidum. .NET 9 HybridCache L1 (Memory) + L2 (Redis) rendaiyum sethu Cache Stampede (ore nerathula 1000 requests cache miss aagi DB-ai hit panradhu) varama thadukkum.",
    codeSnippet: `// Output Caching in Minimal API
builder.Services.AddOutputCache();
app.UseOutputCache();

app.MapGet("/api/v1/catalog", async (AppDbContext db) =>
    await db.Products.AsNoTracking().ToListAsync())
    .CacheOutput(p => p.Expire(TimeSpan.FromMinutes(5)));`,
    keyTakeawaysEn: [
      "IMemoryCache = single-node RAM; IDistributedCache = multi-node Redis.",
      "Output Caching caches HTTP responses at the middleware layer.",
      "HybridCache prevents cache stampedes via coalesced concurrent fetches.",
    ],
    keyTakeawaysTanglish: [
      "IMemoryCache = single server; Redis = multi-server shared cache.",
      "Output Caching middleware-laye full response return pannum.",
      "HybridCache L1+L2 + cache stampede protection tharum.",
    ],
  },
  {
    id: "q-csharp-value-vs-ref-boxing",
    topic: "C# Fundamentals & Memory (Value/Ref, Boxing, Span, GC)",
    difficulty: "Beginner",
    title: "Value Types vs Reference Types, Stack vs Heap & Boxing/Unboxing",
    questionEn:
      "What is the difference between Value Types and Reference Types in C#? Explain Stack vs Heap allocation and Boxing/Unboxing overhead.",
    questionTanglish:
      "C#-la Value Types-kum Reference Types-kum enna difference? Stack vs Heap memory allocation apram Boxing/Unboxing-na enna?",
    answerEn:
      "Value types (int, bool, struct, enum) store their actual data directly—typically on the Stack (or inline inside a containing object/array), and copying them creates an independent copy. Reference types (class, string, array, delegate) store a pointer (reference) on the Stack that points to the actual object allocated on the Managed Heap (managed by the Garbage Collector). Boxing occurs when a Value type is assigned to object or an interface, wrapping it inside a Heap object; Unboxing extracts it back. Excessive boxing hurts performance by creating GC pressure—use generics (List<T>) instead of ArrayList to avoid boxing.",
    answerTanglish:
      "Value types (int, bool, struct, enum) actual value-ai direct-aa Stack-la store pannum; oru variable-ai innoru variable-ku copy panna pudhu copy create aagum. Reference types (class, string, array) Heap-la object create pannittu, adhoda address (pointer) mattum Stack-la vachirukkum—Garbage Collector (GC) Heap-ai clean pannum. Oru int (Value type)-ai object-aa convert panna adhu Heap-la wrap aagum—idha Boxing-nu solrom; thirumba int-aa edutha Unboxing. Neraya boxing nadandha GC load athigamagum, adhanaala ArrayList-ku badhila Generic List<T> use pannanum.",
    codeSnippet: `int x = 42;             // Value Type -> stored on Stack
object boxed = x;       // Boxing -> allocates new object on Heap!
int unboxed = (int)boxed; // Unboxing -> copies value back to Stack

var p1 = new Person { Name = "Arun" }; // Ref Type on Heap
var p2 = p1;            // Copies reference, NOT object!
p2.Name = "Karthik";    // p1.Name is now "Karthik" too!`,
    keyTakeawaysEn: [
      "Value types = struct, int, bool, enum (copied by value).",
      "Reference types = class, interface, string, array (copied by reference on Heap).",
      "Avoid Boxing/Unboxing on hot paths by using Generics (<T>) and Span<T>.",
    ],
    keyTakeawaysTanglish: [
      "Value types = struct, int, bool, enum (value copy aagum).",
      "Reference types = class, string, array (reference address mattum copy aagum).",
      "Boxing thavirkka Generics (<T>) use pannunga.",
    ],
    visualizerId: "csharp-memory",
  },
  {
    id: "q-csharp-string-stringbuilder-record",
    topic: "C# Fundamentals & Memory (Value/Ref, Boxing, Span, GC)",
    difficulty: "Intermediate",
    title: "string vs StringBuilder & class vs record vs struct",
    questionEn:
      "Why is C# string immutable, when should you use StringBuilder, and how does a record differ from a class or struct?",
    questionTanglish:
      "C#-la string yen immutable? StringBuilder eppo use pannanum? record, class, struct moonukkum enna difference?",
    answerEn:
      "C# strings are immutable—every concatenation (+=) allocates a brand-new string object on the Heap, which causes heavy GC pressure inside loops. StringBuilder maintains a mutable internal char buffer, making repeated appends O(1) amortized. Introduced in C# 9, a 'record' is a reference type (or 'record struct' for value type) designed for immutable DTOs and Domain Value Objects—it gives you built-in value-based equality (Equals/== compares properties, not references), concise positional syntax, and non-destructive mutation via 'with'.",
    answerTanglish: [
      "C#-la string immutable—oru loop-la += potta ovvoru vaatiyum pudhu string Heap-la create aagi memory waste aagum. StringBuilder internal buffer vachi modify panradhaala loop-ku super fast. C# 9-la vandha 'record' DTOs & Value Objects-ku best—idhu reference-ai compare pannaama properties value-ai compare pannum (value-based equality), apram 'with' keyword vachi immutable copy create pannalam.",
    ].join(" "),
    codeSnippet: `// Immutable DTO with value-based equality
public record OrderDto(int Id, decimal Total);

var a = new OrderDto(1, 500m);
var b = a with { Total = 750m }; // Non-destructive copy
bool same = a == new OrderDto(1, 500m); // true! (Value equality)`,
    keyTakeawaysEn: [
      "Use StringBuilder for loops or unknown-length dynamic string building.",
      "Use record for DTOs/Value Objects needing value equality and immutability.",
      "Use readonly record struct for small, high-performance value types.",
    ],
    keyTakeawaysTanglish: [
      "Loop-la string join panna StringBuilder use pannunga.",
      "DTOs & Value Objects-ku record use panna value equality free-aa kedaikkum.",
      "Chinna high-speed data-ku readonly record struct podalam.",
    ],
  },
  {
    id: "q-oops-four-pillars-polymorphism",
    topic: "OOPs & SOLID Design Principles",
    difficulty: "Beginner",
    title: "4 Pillars of OOPs & Abstract Class vs Interface in C#",
    questionEn:
      "Explain the 4 pillars of OOPs with C# examples, and when to choose an abstract class vs an interface (including C# 8+ default interface methods).",
    questionTanglish:
      "OOPs-oda 4 pillars enna? C#-la Abstract Class eppo, Interface eppo use pannanum?",
    answerEn:
      "The 4 pillars are Encapsulation (hiding internal state via private fields + properties), Abstraction (exposing essential contracts while hiding complexity), Inheritance (reusing/extending base class behavior), and Polymorphism (compile-time via method overloading; runtime via virtual/override method dispatch). Choose an Interface to define a capability/contract ('can-do', supports multiple inheritance, ideal for DI & mocking). Choose an Abstract Class when sharing common base state/fields, constructors, or partial implementation ('is-a' relationship).",
    answerTanglish:
      "OOPs 4 pillars: Encapsulation (private fields vachi data-ai hide panradhu), Abstraction (necessary contract mattum kaaturadhu), Inheritance (base class properties-ai reuse panradhu), Polymorphism (Compile-time = overloading; Runtime = virtual/override). Interface vandhu capability contract ('can-do', multiple interfaces implement pannalam, DI & unit testing-ku best). Abstract Class vandhu common state/fields & constructor share panna ('is-a' relationship) use aagum.",
    codeSnippet: `public interface IPayment { Task PayAsync(decimal amount); } // Contract

public abstract class BaseProcessor // Shared state + constructor
{
    protected readonly ILogger _logger;
    protected BaseProcessor(ILogger logger) => _logger = logger;
    public virtual string Name => "Base"; // Runtime Polymorphism
}`,
    keyTakeawaysEn: [
      "Compile-time polymorphism = method overloading; Runtime = virtual/override.",
      "Interfaces support multiple implementation and decouple DI dependencies.",
      "Abstract classes can hold fields, constructors, and shared protected logic.",
    ],
    keyTakeawaysTanglish: [
      "Overloading = compile-time polymorphism; virtual/override = runtime polymorphism.",
      "Multiple inheritance-kum DI decoupling-kum Interface use pannunga.",
      "Shared fields & constructors venumna Abstract Class use pannunga.",
    ],
    visualizerId: "oops-solid",
  },
  {
    id: "q-solid-principles",
    topic: "OOPs & SOLID Design Principles",
    difficulty: "Intermediate",
    title: "SOLID Design Principles in .NET Core (with Real Examples)",
    questionEn:
      "Explain all 5 SOLID principles and how they apply to a real ASP.NET Core Web API.",
    questionTanglish:
      "SOLID 5 principles-aiyum ASP.NET Core Web API real-world example-oda explain pannunga.",
    answerEn:
      "S (Single Responsibility): A class should have one reason to change (e.g., separate OrderController, OrderService, and EmailNotifier). O (Open/Closed): Open for extension, closed for modification—add new discount/payment types by adding a new IPaymentStrategy class instead of editing if/else blocks. L (Liskov Substitution): Subtypes must be substitutable for their base types without breaking expectations (don't throw NotImplementedException in a subclass). I (Interface Segregation): Split fat interfaces into small, role-specific ones (IReadRepository vs IWriteRepository). D (Dependency Inversion): High-level services depend on abstractions (IOrderRepository), not concrete EF Core classes, wired via .NET DI.",
    answerTanglish:
      "S (Single Responsibility): Oru class-ku ore oru velai dhaan irukkanum (Controller, Service, EmailSender thani thani). O (Open/Closed): Pudhu feature add panna existing code-ai edit pannaama (no if/else), pudhu class/strategy add pannanum. L (Liskov Substitution): Child class base class-ku badhila replace pannaalum behavior break aaga koodadhu. I (Interface Segregation): Periya interface-ai chinna chinna interfaces-aa pirikkanum (IReadRepo, IWriteRepo). D (Dependency Inversion): High-level class concrete class-ai nambi irukkaama Interface-ai (IOrderRepository) depend pannanum—.NET DI idha dhaan pannudhu!",
    codeSnippet: `// OCP + DIP: OrderService depends on abstraction, not concrete Stripe/UPI
public interface IPaymentGateway { Task<bool> ChargeAsync(decimal amt); }

public class OrderService(IPaymentGateway gateway) // DIP!
{
    public Task<bool> CheckoutAsync(decimal total) => gateway.ChargeAsync(total);
}`,
    keyTakeawaysEn: [
      "SRP keeps controllers thin and services focused.",
      "OCP + DIP + Strategy Pattern eliminate fragile if/else chains.",
      "ISP prevents classes from implementing unused interface methods.",
    ],
    keyTakeawaysTanglish: [
      "SRP controllers-ai clean-aa vachirukkum.",
      "OCP + DIP use panna if/else chain illaama easy-aa extend pannalam.",
      "ISP unnecessary methods implement panradhai thadukkum.",
    ],
    visualizerId: "oops-solid",
  },
  {
    id: "q-design-patterns-strategy-factory-repo",
    topic: "Design Patterns (Repository, Factory, Strategy, CQRS)",
    difficulty: "Intermediate",
    title: "Most Asked Design Patterns in .NET: Strategy, Factory, Repository & CQRS",
    questionEn:
      "Explain the Strategy, Factory, Repository + Unit of Work, and CQRS/Mediator patterns in .NET Core.",
    questionTanglish:
      ".NET Core-la mostly kekkura Strategy, Factory, Repository, apram CQRS/Mediator design patterns-ai explain pannunga.",
    answerEn:
      "Strategy Pattern encapsulates interchangeable algorithms behind an interface (e.g., IPaymentStrategy implemented by UpiPayment, CardPayment) so behavior can be swapped at runtime. Factory Pattern centralizes object creation logic (e.g., IPaymentFactory.Create(\"UPI\")) or uses .NET 8 Keyed Services (AddKeyedScoped). Repository + Unit of Work abstracts data access and coordinates atomic transactions across repositories (though EF Core's DbContext already implements Unit of Work). CQRS (Command Query Responsibility Segregation, often via MediatR) separates Write operations (Commands) from Read operations (Queries) for cleaner scaling and validation.",
    answerTanglish:
      "Strategy Pattern: Ore interface (IPaymentStrategy) kulla multiple algorithms (UPI, Card, Wallet) vachi runtime-la swap panradhu. Factory Pattern: Object creation logic-ai ore edathula handle panradhu (.NET 8-la Keyed Services kooda use pannalam). Repository + Unit of Work: DB logic-ai separate panni atomic SaveChanges() handle panradhu. CQRS (with MediatR): Read (Queries) & Write (Commands) operations-ai thani thaniyaa pirichi clean architecture-aa maintain panradhu.",
    codeSnippet: `// .NET 8 Keyed Services (Built-in Factory + Strategy!)
builder.Services.AddKeyedScoped<IPaymentStrategy, UpiPayment>("upi");
builder.Services.AddKeyedScoped<IPaymentStrategy, CardPayment>("card");

app.MapPost("/pay/{method}", async (
    string method, decimal amount, IServiceProvider sp) =>
{
    var strategy = sp.GetRequiredKeyedService<IPaymentStrategy>(method);
    return Results.Ok(await strategy.PayAsync(amount));
});`,
    keyTakeawaysEn: [
      "Strategy = swap algorithms via a common interface.",
      "Factory / .NET 8 Keyed Services = resolve the right implementation dynamically.",
      "CQRS = separate read models from write commands for maintainability and scale.",
    ],
    keyTakeawaysTanglish: [
      "Strategy = common interface vazhiya runtime-la logic swap panradhu.",
      "Factory / .NET 8 Keyed Services = key-ku yetha implementation-ai edukkuradhu.",
      "CQRS = Read & Write logic-ai pirichi clean-aa scale panradhu.",
    ],
    visualizerId: "design-patterns",
  },
];

export const QUESTIONS: Question[] = STARTER_QUESTIONS.map((q) => ({
  ...q,
  customVisualizer: q.customVisualizer ?? QUESTION_CUSTOM_VISUALIZERS[q.id],
}));
