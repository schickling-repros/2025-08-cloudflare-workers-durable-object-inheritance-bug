# Cloudflare Workers DurableObject Inheritance Bug

This repository contains a minimal reproduction of a DurableObject inheritance type compatibility issue in `@cloudflare/workers-types@4.20250807.0` where DurableObject subclasses cannot be converted to the base `DurableObject` type due to incompatible Request types in method signatures.

## Problem Summary

When extending `DurableObject` and implementing a `fetch` method, TypeScript reports that the subclass cannot be converted to the base `DurableObject` type because of incompatible `Request` type signatures.

## Error Message

```
Conversion of type 'this' to type 'DurableObject' may be a mistake because neither type sufficiently overlaps with the other. If this was intentional, convert the expression to 'unknown' first.
  Type 'TestRpcDurableObject' is not comparable to type 'DurableObject'.
    Types of property 'fetch' are incompatible.
      Type '(request: Request<unknown, CfProperties<unknown>>) => Promise<Response>' is not comparable to type '(request: Request<unknown, CfProperties<unknown>>) => Response | Promise<Response>'.
        Types of parameters 'request' and 'request' are incompatible.
          Type 'Request<unknown, CfProperties<unknown>>' is missing the following properties from type 'Request<unknown, CfProperties<unknown>>': cache, credentials, destination, mode, and 2 more.
```

## Root Cause

This issue is **related but distinct** from general Request/Response type incompatibilities. While those affect function parameters, this specifically affects:

1. **Class inheritance compatibility** - Subclasses can't be assigned to parent types
2. **Method signature matching** - Child class `fetch` methods don't match parent signatures  
3. **Self-reference type checking** - `this` cannot be converted to base class type

The underlying cause is the same: Cloudflare's `Request` type is missing standard Web API properties:
- `cache: RequestCache`
- `credentials: RequestCredentials`
- `destination: RequestDestination` 
- `mode: RequestMode`

## Reproduction Steps

1. Clone this repository
2. Install dependencies: `npm install`
3. Run the reproduction: `npm run reproduce`
4. Observe the TypeScript inheritance compatibility error

## Expected vs Actual Behavior

**Expected:** DurableObject subclasses should be assignable to base `DurableObject` type when method signatures are compatible
**Actual:** TypeScript prevents inheritance due to Request type property mismatches

## Impact

- Cannot use DurableObject subclasses polymorphically
- Breaks object-oriented patterns with DurableObjects
- Forces type assertions or workarounds for basic inheritance
- Prevents proper abstraction over DurableObject implementations

## Common Scenarios Affected

This affects:
- DurableObject inheritance hierarchies
- Functions accepting base `DurableObject` types  
- Polymorphic usage of DurableObject subclasses
- Type-safe DurableObject factory patterns
- Testing with mock DurableObject implementations

## Workaround

Current workaround requires type assertion:

```typescript
const durableObject: DurableObject = this as unknown as DurableObject
// or
return acceptsDurableObject(testObj as any)
```

## Environment

- `@cloudflare/workers-types`: 4.20250807.0
- `typescript`: ^5.5.4
- Node.js: 18+

## Related Issues

This is part of a broader set of Web API type incompatibilities. The missing Request properties also cause:
- Parameter type mismatches in fetch handlers
- URLSearchParams iterator method issues
- Headers compatibility problems

## Proposed Solution

Add the missing Request properties (`cache`, `credentials`, `destination`, `mode`) to Cloudflare's Request type to match the standard Web API and enable proper inheritance compatibility.