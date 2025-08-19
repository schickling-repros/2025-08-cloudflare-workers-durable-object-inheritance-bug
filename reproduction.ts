/**
 * Minimal reproduction of DurableObject inheritance type compatibility issue
 * in @cloudflare/workers-types@4.20250807.0
 * 
 * Issue: DurableObject subclasses cannot be converted to DurableObject type
 * due to incompatible Request types in fetch method signatures
 */

// This reproduces the exact error from the user's report
class TestRpcDurableObject extends DurableObject {
  constructor(
    state: DurableObjectState,
    env: unknown
  ) {
    super(state, env)
  }

  // This fetch method signature should be compatible with DurableObject.fetch
  // but causes inheritance compatibility issues
  async fetch(request: Request): Promise<Response> {
    return new Response('Hello from TestRpcDurableObject')
  }

  // This method demonstrates the type conversion error
  someMethod() {
    // This line causes the error:
    // "Conversion of type 'this' to type 'DurableObject' may be a mistake"
    // "Types of property 'fetch' are incompatible"
    // "Type 'Request<unknown, CfProperties<unknown>>' is missing properties: cache, credentials, destination, mode"
    const durableObject: DurableObject = this
    
    return durableObject
  }
}

// Alternative demonstration of the inheritance issue
function demonstrateDurableObjectInheritanceIssue() {
  const state = {} as DurableObjectState
  const env = {}
  
  const testObj = new TestRpcDurableObject(state, env)
  
  // Function that expects base DurableObject
  function acceptsDurableObject(obj: DurableObject): DurableObject {
    return obj
  }
  
  // This assignment should work but causes the same type error
  // because TestRpcDurableObject's fetch method has incompatible Request type
  return acceptsDurableObject(testObj)
}

// More specific demonstration of method signature incompatibility  
function demonstrateMethodSignatureIssue() {
  class MyDurableObject extends DurableObject {
    // This should override DurableObject.fetch but causes type issues
    async fetch(request: Request): Promise<Response> {
      // The Request type here is missing properties compared to
      // what DurableObject.fetch expects, causing inheritance issues
      
      // This shows the specific properties causing the issue:
      // request.cache        // Missing in CF Request type
      // request.credentials  // Missing in CF Request type  
      // request.destination  // Missing in CF Request type
      // request.mode         // Missing in CF Request type
      
      return new Response('test')
    }
  }
  
  const state = {} as DurableObjectState
  const env = {}
  const obj = new MyDurableObject(state, env)
  
  // This demonstrates the inheritance incompatibility
  const baseObj: DurableObject = obj  // Type error here
  
  return baseObj
}

export { 
  TestRpcDurableObject, 
  demonstrateDurableObjectInheritanceIssue,
  demonstrateMethodSignatureIssue 
}