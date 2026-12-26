import { VisualizerStep } from "@/types/interview";

export const MIDDLEWARE_CODE = `var app = builder.Build();

app.UseExceptionHandler("/error");   // 1. Exception Handling
app.UseHttpsRedirection();           // 2. HTTPS Redirection
app.UseRouting();                    // 3. Endpoint Routing
app.UseAuthentication();             // 4. Authentication (JWT/Cookie)
app.UseAuthorization();              // 5. Authorization (Roles/Policies)

app.Use(async (context, next) =>     // 6. Custom Middleware
{
    logger.LogInformation("Before next()");
    await next(context);             // Passes to Endpoint
    logger.LogInformation("After next() - Response");
});

app.MapControllers();                // 7. Endpoint Execution`;

export const MIDDLEWARE_NORMAL_STEPS: VisualizerStep[] = [
  {
    stepIndex: 0,
    activeNodeId: "exception",
    highlightedCodeLines: [3],
    durationMs: 1800,
    flowDirection: "request",
    captionEn:
      "Request enters ExceptionHandler first. It wraps the entire pipeline in a try/catch block.",
    captionTanglish:
      "Request first ExceptionHandler-kulla pogudhu. Idhu full pipeline-aiyum try/catch maari wrap panni vachirukkum.",
  },
  {
    stepIndex: 1,
    activeNodeId: "https",
    highlightedCodeLines: [4],
    durationMs: 1600,
    flowDirection: "request",
    captionEn:
      "HttpsRedirection checks if the request is already HTTPS; since it's secure, it calls next().",
    captionTanglish:
      "HttpsRedirection request HTTPS-aa-nu check pannudhu; already secure-aa irukkuradhaala next() call pannudhu.",
  },
  {
    stepIndex: 2,
    activeNodeId: "routing",
    highlightedCodeLines: [5],
    durationMs: 1800,
    flowDirection: "request",
    captionEn:
      "UseRouting() matches the URL to an Endpoint and attaches endpoint metadata to HttpContext.",
    captionTanglish:
      "UseRouting() URL-ai match panni endha Endpoint-nu kandupudichi metadata-ai HttpContext-la attach pannudhu.",
  },
  {
    stepIndex: 3,
    activeNodeId: "authN",
    highlightedCodeLines: [6],
    durationMs: 1800,
    flowDirection: "request",
    captionEn:
      "UseAuthentication() validates the Bearer JWT token and populates HttpContext.User.",
    captionTanglish:
      "UseAuthentication() Bearer JWT token-ai verify panni HttpContext.User identity-ai set pannudhu.",
  },
  {
    stepIndex: 4,
    activeNodeId: "authZ",
    highlightedCodeLines: [7],
    durationMs: 1800,
    flowDirection: "request",
    captionEn:
      "UseAuthorization() checks [Authorize] policies. User has valid role, so it calls next().",
    captionTanglish:
      "UseAuthorization() user role/policy-ai check pannudhu. Valid-aa irukkuradhaala adutha step-ku anuppudhu.",
  },
  {
    stepIndex: 5,
    activeNodeId: "custom",
    highlightedCodeLines: [9, 10, 11, 12],
    durationMs: 2000,
    flowDirection: "request",
    captionEn:
      "Custom Middleware logs 'Before next()' and awaits next(context) to invoke the endpoint.",
    captionTanglish:
      "Custom Middleware 'Before next()' log pannittu, await next(context) call panni endpoint-ku pogudhu.",
  },
  {
    stepIndex: 6,
    activeNodeId: "endpoint",
    highlightedCodeLines: [16],
    durationMs: 2200,
    flowDirection: "request",
    captionEn:
      "Terminal Endpoint (Controller/Minimal API) executes business logic and generates 200 OK JSON.",
    captionTanglish:
      "Endpoint (Controller/Minimal API) business logic run panni 200 OK JSON response ready pannudhu.",
  },
  {
    stepIndex: 7,
    activeNodeId: "custom",
    highlightedCodeLines: [13],
    durationMs: 1800,
    flowDirection: "response",
    captionEn:
      "Response travels back in reverse! Custom Middleware resumes after await next() and logs response.",
    captionTanglish:
      "Response reverse-la thirumbi varudhu! Custom Middleware await next()-ku apram ulla code-ai run pannudhu.",
  },
  {
    stepIndex: 8,
    activeNodeId: "authZ",
    highlightedCodeLines: [7],
    durationMs: 1300,
    flowDirection: "response",
    captionEn:
      "Response unwinds back through Authorization & Authentication without extra changes.",
    captionTanglish:
      "Response Authorization & Authentication vazhiya thirumba unwind aagi mela pogudhu.",
  },
  {
    stepIndex: 9,
    activeNodeId: "exception",
    highlightedCodeLines: [3],
    durationMs: 1800,
    flowDirection: "response",
    captionEn:
      "ExceptionHandler sees no unhandled exception and Kestrel sends the 200 OK response to the client.",
    captionTanglish:
      "ExceptionHandler entha error-um illa-nu confirm pannittu Kestrel vazhiya client-ku 200 OK anuppidudhu.",
  },
];

export const MIDDLEWARE_SHORT_CIRCUIT_STEPS: VisualizerStep[] = [
  {
    stepIndex: 0,
    activeNodeId: "exception",
    highlightedCodeLines: [3],
    durationMs: 1600,
    flowDirection: "request",
    captionEn:
      "Request enters ExceptionHandler at the start of the pipeline.",
    captionTanglish:
      "Request ExceptionHandler vazhiya pipeline-kulla enter aagudhu.",
  },
  {
    stepIndex: 1,
    activeNodeId: "https",
    highlightedCodeLines: [4],
    durationMs: 1400,
    flowDirection: "request",
    captionEn: "HttpsRedirection passes the HTTPS request forward.",
    captionTanglish: "HttpsRedirection HTTPS request-ai adutha step-ku pass pannudhu.",
  },
  {
    stepIndex: 2,
    activeNodeId: "routing",
    highlightedCodeLines: [5],
    durationMs: 1600,
    flowDirection: "request",
    captionEn:
      "UseRouting() resolves the target endpoint and sees it requires [Authorize].",
    captionTanglish:
      "UseRouting() endpoint-ai match panni adhukku [Authorize] thevai-nu metadata-la note pannudhu.",
  },
  {
    stepIndex: 3,
    activeNodeId: "authN",
    highlightedCodeLines: [6],
    durationMs: 1800,
    flowDirection: "request",
    captionEn:
      "UseAuthentication() checks headers—no valid JWT token found! User remains unauthenticated.",
    captionTanglish:
      "UseAuthentication() header check pannudhu—valid JWT token illa! So user unauthenticated.",
  },
  {
    stepIndex: 4,
    activeNodeId: "authZ",
    highlightedCodeLines: [7],
    durationMs: 2400,
    flowDirection: "short-circuit",
    captionEn:
      "SHORT-CIRCUIT! UseAuthorization() sees unauthenticated user, sets 401 Unauthorized, and does NOT call next().",
    captionTanglish:
      "SHORT-CIRCUIT! UseAuthorization() user login pannala-nu paathu 401 Unauthorized set pannittu next()-ai call pannama stop pannidudhu!",
  },
  {
    stepIndex: 5,
    activeNodeId: "routing",
    highlightedCodeLines: [5],
    durationMs: 1500,
    flowDirection: "short-circuit",
    captionEn:
      "Custom Middleware and Endpoint are completely skipped! 401 response flows back through Routing.",
    captionTanglish:
      "Custom Middleware & Endpoint-ku pogave illa! 401 response Routing vazhiya thirumba return aagudhu.",
  },
  {
    stepIndex: 6,
    activeNodeId: "exception",
    highlightedCodeLines: [3],
    durationMs: 1800,
    flowDirection: "short-circuit",
    captionEn:
      "401 Unauthorized reaches Kestrel and is sent to the client—saving DB & CPU resources.",
    captionTanglish:
      "401 Unauthorized client-ku pogudhu. DB & Controller execution save aagiduchi!",
  },
];

export const ROUTING_ATTR_CODE = `[ApiController]
[Route("api/v1/[controller]")]      // Base: /api/v1/products
public class ProductsController : ControllerBase
{
    [HttpGet("{id:int}")]             // Constraint: id must be int
    public IActionResult GetById(
        [FromRoute] int id,           // Extracted from URL path
        [FromQuery] bool includeReviews = false) // Query string
    {
        return Ok(new { id, includeReviews });
    }
}`;

export const ROUTING_MINIMAL_CODE = `var app = builder.Build();

// Minimal API Endpoint Registration
app.MapGet("/api/v1/products/{id:int}", (
    int id,                           // Bound from route {id}
    bool includeReviews = false) =>   // Bound from ?includeReviews=true
{
    return Results.Ok(new { id, includeReviews });
});`;

export const ROUTING_ATTR_STEPS: VisualizerStep[] = [
  {
    stepIndex: 0,
    activeNodeId: "incoming",
    highlightedCodeLines: [2],
    durationMs: 1800,
    flowDirection: "request",
    captionEn:
      "Incoming HTTP request arrives: GET /api/v1/products/42?includeReviews=true",
    captionTanglish:
      "Incoming HTTP request varudhu: GET /api/v1/products/42?includeReviews=true",
  },
  {
    stepIndex: 1,
    activeNodeId: "route-table",
    highlightedCodeLines: [2, 5],
    durationMs: 2000,
    flowDirection: "request",
    captionEn:
      "EndpointRoutingMiddleware scans the route table: skips /orders/{id}, matches /api/v1/products/{id:int}.",
    captionTanglish:
      "EndpointRoutingMiddleware route table check pannudhu: /orders/{id} skip panni /api/v1/products/{id:int} match pannudhu.",
  },
  {
    stepIndex: 2,
    activeNodeId: "constraint-check",
    highlightedCodeLines: [5],
    durationMs: 1800,
    flowDirection: "request",
    captionEn:
      "Route constraint {id:int} validates '42' is a valid 32-bit integer (if 'abc', returns 404).",
    captionTanglish:
      "Route constraint {id:int} '42' oru valid integer-aa-nu check pannudhu ('abc' irundha 404 aagum).",
  },
  {
    stepIndex: 3,
    activeNodeId: "param-extract",
    highlightedCodeLines: [7, 8],
    durationMs: 2000,
    flowDirection: "request",
    captionEn:
      "Model Binding extracts id = 42 from [FromRoute] and includeReviews = true from [FromQuery].",
    captionTanglish:
      "Model Binding [FromRoute]-la irundhu id = 42, [FromQuery]-la irundhu includeReviews = true extract pannudhu.",
  },
  {
    stepIndex: 4,
    activeNodeId: "endpoint-select",
    highlightedCodeLines: [6, 10],
    durationMs: 2000,
    flowDirection: "response",
    captionEn:
      "Selected Endpoint: ProductsController.GetById(42, true) executes and returns 200 OK!",
    captionTanglish:
      "Selected Endpoint: ProductsController.GetById(42, true) execute aagi 200 OK tharudhu!",
  },
];

export const ROUTING_MINIMAL_STEPS: VisualizerStep[] = [
  {
    stepIndex: 0,
    activeNodeId: "incoming",
    highlightedCodeLines: [4],
    durationMs: 1800,
    flowDirection: "request",
    captionEn:
      "Incoming HTTP request arrives: GET /api/v1/products/42?includeReviews=true",
    captionTanglish:
      "Incoming HTTP request varudhu: GET /api/v1/products/42?includeReviews=true",
  },
  {
    stepIndex: 1,
    activeNodeId: "route-table",
    highlightedCodeLines: [4],
    durationMs: 1900,
    flowDirection: "request",
    captionEn:
      "Route trie matches GET /api/v1/products/{id:int} directly to the registered RequestDelegate.",
    captionTanglish:
      "Route trie direct-aa app.MapGet(\"/api/v1/products/{id:int}\") delegate-ai match pannudhu.",
  },
  {
    stepIndex: 2,
    activeNodeId: "constraint-check",
    highlightedCodeLines: [4],
    durationMs: 1700,
    flowDirection: "request",
    captionEn:
      "Constraint {id:int} passes for '42'. No Controller activation or MVC filter pipeline needed!",
    captionTanglish:
      "{id:int} constraint '42'-ku pass aagudhu. Controller create panna thevai illa, super fast!",
  },
  {
    stepIndex: 3,
    activeNodeId: "param-extract",
    highlightedCodeLines: [5, 6],
    durationMs: 1900,
    flowDirection: "request",
    captionEn:
      "Minimal API parameter binding injects int id = 42 and bool includeReviews = true into the lambda.",
    captionTanglish:
      "Minimal API parameter binding id = 42 & includeReviews = true-ai lambda-kulla inject pannudhu.",
  },
  {
    stepIndex: 4,
    activeNodeId: "endpoint-select",
    highlightedCodeLines: [8],
    durationMs: 2000,
    flowDirection: "response",
    captionEn:
      "Lambda executes directly and serializes Results.Ok(...) as JSON with minimal allocations.",
    captionTanglish:
      "Lambda direct-aa run aagi Results.Ok(...) JSON-aa low memory allocation-la return pannudhu!",
  },
];

export const DI_CODE = `// Service Registrations in Program.cs
builder.Services.AddTransient<ITransientOp, Operation>(); // New every injection
builder.Services.AddScoped<IScopedOp, Operation>();       // 1 per HTTP Request
builder.Services.AddSingleton<ISingletonOp, Operation>(); // 1 for App Lifetime

// Controller + Helper Service both inject all 3 lifetimes
public class OrdersController(
    ITransientOp t1, IScopedOp s1, ISingletonOp g1,
    OrderProcessor processor) // processor also injects t2, s2, g2!
{
    public IActionResult Get() => Ok(new { t1, s1, g1, processor });
}`;

export const DI_STEPS: VisualizerStep[] = [
  {
    stepIndex: 0,
    activeNodeId: "container-boot",
    highlightedCodeLines: [2, 3, 4],
    durationMs: 2000,
    flowDirection: "request",
    captionEn:
      "App starts: DI Container registers Transient, Scoped, and Singleton descriptors. Singleton #G1 is created once.",
    captionTanglish:
      "App start aagudhu: DI Container 3 lifetimes-aiyum register pannudhu. Singleton #G1 ore vaati create aagum.",
  },
  {
    stepIndex: 1,
    activeNodeId: "req1-controller",
    highlightedCodeLines: [7, 8],
    durationMs: 2200,
    flowDirection: "request",
    captionEn:
      "HTTP Request 1 arrives: Controller receives new Transient #T1, new Scoped #S1 (for Req 1), and shared Singleton #G1.",
    captionTanglish:
      "HTTP Request 1 varudhu: Controller-ku pudhu Transient #T1, pudhu Scoped #S1, apram shared Singleton #G1 kedaikkudhu.",
  },
  {
    stepIndex: 2,
    activeNodeId: "req1-service",
    highlightedCodeLines: [9],
    durationMs: 2400,
    flowDirection: "request",
    captionEn:
      "OrderProcessor inside Request 1 gets a NEW Transient #T2, REUSES Request 1's Scoped #S1, and shares Singleton #G1.",
    captionTanglish:
      "Adhe Request 1-la OrderProcessor-ku PUDHU Transient #T2 kedaikkum, aana Scoped #S1 & Singleton #G1 REUSE aagum!",
  },
  {
    stepIndex: 3,
    activeNodeId: "req1-dispose",
    highlightedCodeLines: [3],
    durationMs: 2000,
    flowDirection: "response",
    captionEn:
      "Request 1 finishes: Transient (#T1, #T2) and Scoped (#S1) are disposed. Singleton #G1 stays alive!",
    captionTanglish:
      "Request 1 mudinjiduchi: Transient (#T1, #T2) & Scoped (#S1) dispose aagidum. Singleton #G1 uyiroda irukkum!",
  },
  {
    stepIndex: 4,
    activeNodeId: "req2-all",
    highlightedCodeLines: [2, 3, 4, 8, 9],
    durationMs: 2500,
    flowDirection: "request",
    captionEn:
      "HTTP Request 2 arrives: New Transient #T3 & #T4, NEW Scoped #S2 (shared inside Req 2), and the SAME Singleton #G1!",
    captionTanglish:
      "HTTP Request 2 varudhu: Pudhu Transient #T3 & #T4, PUDHU Scoped #S2 (Req 2-ku mattum), aana ADHE Singleton #G1!",
  },
];

export const CSHARP_MEMORY_CODE = `void ProcessOrder()
{
    int count = 42;             // 1. Value Type on Stack
    int copy = count;           // 2. Independent copy on Stack
    object boxed = count;       // 3. BOXING: wraps 42 on Heap!
    int unboxed = (int)boxed;   // 4. UNBOXING: back to Stack

    var p1 = new Order { Id = 1 }; // 5. Ref Type on Managed Heap
    var p2 = p1;                   // 6. Copies pointer, same Heap obj!
    p2.Id = 99;                    // 7. Mutates p1.Id too!
}`;

export const CSHARP_MEMORY_STEPS: VisualizerStep[] = [
  {
    stepIndex: 0,
    activeNodeId: "stack-value",
    highlightedCodeLines: [3, 4],
    durationMs: 2200,
    flowDirection: "request",
    captionEn:
      "Value types (int count = 42) live directly on the Stack. Copying 'count' to 'copy' creates two independent values.",
    captionTanglish:
      "Value type (int count = 42) direct-aa Stack-la store aagudhu. 'copy = count' podumbodhu thani copy create aagudhu.",
  },
  {
    stepIndex: 1,
    activeNodeId: "boxing",
    highlightedCodeLines: [5],
    durationMs: 2400,
    flowDirection: "short-circuit",
    captionEn:
      "BOXING! Assigning 'count' to 'object' allocates a wrapper object on the Managed Heap—adding GC overhead.",
    captionTanglish:
      "BOXING! Value type-ai 'object'-ku assign panna Managed Heap-la pudhu object allocate aagum—GC load athigamagum!",
  },
  {
    stepIndex: 2,
    activeNodeId: "unboxing",
    highlightedCodeLines: [6],
    durationMs: 2000,
    flowDirection: "response",
    captionEn:
      "UNBOXING extracts the int (42) from the Heap object back onto the Stack with a runtime type check.",
    captionTanglish:
      "UNBOXING Heap object-la irundhu int (42)-ai type check panni thirumba Stack-ku eduthuttu varudhu.",
  },
  {
    stepIndex: 3,
    activeNodeId: "heap-ref",
    highlightedCodeLines: [8, 9, 10],
    durationMs: 2500,
    flowDirection: "request",
    captionEn:
      "Reference types (Order) live on the Heap. p1 and p2 hold pointers on the Stack to the SAME Heap object—mutating p2.Id changes p1.Id!",
    captionTanglish:
      "Reference type (Order) Heap-la irukkum. p1 & p2 rendume Stack-la ore Heap address-ai point pannum—p2.Id maathina p1.Id-um maarum!",
  },
];

export const OOPS_SOLID_CODE = `// S: Single Responsibility | I: Segregated Interfaces
public interface IPaymentGateway { Task<bool> ChargeAsync(decimal amt); }

// O: Open/Closed -> Add new gateway without modifying OrderService!
public class StripeGateway : IPaymentGateway { /* ... */ }
public class RazorpayGateway : IPaymentGateway { /* ... */ }

// D: Dependency Inversion -> Depend on Abstraction, not Concrete!
public class OrderService(IPaymentGateway gateway)
{
    public Task<bool> CheckoutAsync(decimal total)
        => gateway.ChargeAsync(total); // L: Liskov Substitution
}`;

export const OOPS_SOLID_STEPS: VisualizerStep[] = [
  {
    stepIndex: 0,
    activeNodeId: "srp",
    highlightedCodeLines: [2, 9],
    durationMs: 2200,
    flowDirection: "request",
    captionEn:
      "SRP & ISP: OrderService only orchestrates checkout, while IPaymentGateway is a focused single-purpose interface.",
    captionTanglish:
      "SRP & ISP: OrderService checkout mattum paakkum; IPaymentGateway chinna focused interface-aa irukku.",
  },
  {
    stepIndex: 1,
    activeNodeId: "dip",
    highlightedCodeLines: [9],
    durationMs: 2300,
    flowDirection: "request",
    captionEn:
      "Dependency Inversion (DIP): OrderService depends on IPaymentGateway abstraction—never 'new StripeGateway()'.",
    captionTanglish:
      "Dependency Inversion (DIP): OrderService concrete class-ai nambaama IPaymentGateway interface-ai depend pannudhu.",
  },
  {
    stepIndex: 2,
    activeNodeId: "ocp",
    highlightedCodeLines: [5, 6],
    durationMs: 2300,
    flowDirection: "request",
    captionEn:
      "Open/Closed (OCP): To support Razorpay, we add RazorpayGateway without touching OrderService code!",
    captionTanglish:
      "Open/Closed (OCP): Pudhu Razorpay add panna OrderService-ai edit pannaama RazorpayGateway class add panna podhum!",
  },
  {
    stepIndex: 3,
    activeNodeId: "lsp",
    highlightedCodeLines: [11, 12],
    durationMs: 2200,
    flowDirection: "response",
    captionEn:
      "Liskov Substitution & Polymorphism: Any IPaymentGateway (Stripe or Razorpay) works seamlessly at runtime.",
    captionTanglish:
      "Liskov Substitution & Polymorphism: Stripe or Razorpay edhu inject pannaalum runtime-la correct-aa work aagum!",
  },
];

export const DESIGN_PATTERN_CODE = `// .NET 8 Keyed Services = Factory + Strategy Pattern!
builder.Services.AddKeyedScoped<IPaymentStrategy, UpiPayment>("upi");
builder.Services.AddKeyedScoped<IPaymentStrategy, CardPayment>("card");

app.MapPost("/pay/{method}", async (
    string method, decimal amount, IServiceProvider sp) =>
{
    // Factory resolves Strategy dynamically by key
    var strategy = sp.GetRequiredKeyedService<IPaymentStrategy>(method);
    return Results.Ok(await strategy.PayAsync(amount));
});`;

export const DESIGN_PATTERN_STEPS: VisualizerStep[] = [
  {
    stepIndex: 0,
    activeNodeId: "client",
    highlightedCodeLines: [5, 6],
    durationMs: 2000,
    flowDirection: "request",
    captionEn:
      "Client sends POST /pay/upi with amount=500. No giant switch/if-else block needed!",
    captionTanglish:
      "Client POST /pay/upi anuppudhu. Periya if/else or switch case edhuvume thevai illa!",
  },
  {
    stepIndex: 1,
    activeNodeId: "factory",
    highlightedCodeLines: [2, 3, 9],
    durationMs: 2300,
    flowDirection: "request",
    captionEn:
      "Factory (.NET Keyed ServiceProvider) looks up key 'upi' and resolves UpiPayment strategy.",
    captionTanglish:
      "Factory (Keyed ServiceProvider) 'upi' key-ai paathu UpiPayment class-ai resolve pannudhu.",
  },
  {
    stepIndex: 2,
    activeNodeId: "strategy",
    highlightedCodeLines: [10],
    durationMs: 2200,
    flowDirection: "response",
    captionEn:
      "Selected Strategy executes PayAsync(500) via IPaymentStrategy and returns 200 OK!",
    captionTanglish:
      "Select aana UpiPayment strategy PayAsync(500) run panni 200 OK response anuppudhu!",
  },
];
