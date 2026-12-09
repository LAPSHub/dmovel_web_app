// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      AC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      AD: x0 => x0.height,
      AE: (o, p) => p in o,
      AF: x0 => x0.key,
      AG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      AH: (x0,x1) => x0.getElementsByClassName(x1),
      AI: () => globalThis.window,
      AJ: (o, t) => typeof o === t,
      AK: (x0,x1) => x0.decode(x1),
      AL: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      AM: (o) => Array.isArray(o) || o instanceof Array,
      AN: (x0,x1) => ({unique: x0,multiEntry: x1}),
      AO: () => globalThis.dmovelInitAutofill(),
      AP: x0 => x0.active,
      AQ: (x0,x1) => { x0.defer = x1 },
      AR: x0 => x0.code,
      B: () => new Error().stack,
      BB: x0 => new Uint8Array(x0),
      BC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      BD: x0 => x0.width,
      BE: (x0,x1) => { x0.textContent = x1 },
      BF: x0 => x0.identifier,
      BG: x0 => x0.history,
      BH: (x0,x1) => x0.dispatchEvent(x1),
      BI: (o, p) => p in o,
      BJ: (o) => {
        const typeofValue = typeof o;
        return (typeofValue === 'object') ||
            typeofValue === 'function';
      },
      BK: (x0,x1) => x0.adoptText(x1),
      BL: (x0,x1) => x0.createImageBitmap(x1),
      BM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BN: (x0,x1,x2,x3) => x0.createIndex(x1,x2,x3),
      BO: () => globalThis.dmovelGetPendingAutofill(),
      BP: x0 => ({audio: x0}),
      BQ: (x0,x1) => { x0.async = x1 },
      BR: x0 => x0.name,
      C: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      CB: x0 => new Uint8ClampedArray(x0),
      CC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      CD: x0 => x0.screen,
      CE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CF: x0 => x0.touches,
      CG: x0 => x0.search,
      CH: (x0,x1) => x0.createEvent(x1),
      CI: x0 => x0.groups,
      CJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CK: x0 => x0.first(),
      CL: x0 => new Blob(x0),
      CM: (x0,x1) => { x0.onerror = x1 },
      CN: (x0,x1) => ({keyPath: x0,autoIncrement: x1}),
      CO: x0 => x0.password,
      CP: x0 => x0.getAudioTracks(),
      CQ: () => globalThis.console,
      CR: (x0,x1,x2,x3,x4,x5,x6,x7) => ({apiKey: x0,authDomain: x1,databaseURL: x2,projectId: x3,storageBucket: x4,messagingSenderId: x5,measurementId: x6,appId: x7}),
      D: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      DB: x0 => new Int16Array(x0),
      DC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: x0 => x0.matches,
      DF: x0 => x0.pressure,
      DG: x0 => x0.location,
      DH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      DI: (x0,x1,x2) => x0.emit(x1,x2),
      DJ: x0 => ({createScriptURL: x0}),
      DK: x0 => x0.next(),
      DL: x0 => x0.close(),
      DM: x0 => x0.message,
      DN: (x0,x1,x2) => x0.createObjectStore(x1,x2),
      DO: x0 => x0.email,
      DP: x0 => x0.permissions,
      DQ: x0 => x0.trustedTypes,
      DR: (x0,x1) => globalThis.firebase_core.initializeApp(x0,x1),
      E: Function.prototype.call.bind(Number.prototype.toString),
      EB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      EC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ED: x0 => x0.tabIndex,
      EE: (x0,x1) => x0.matchMedia(x1),
      EF: x0 => x0.tiltY,
      EG: x0 => x0.pathname,
      EH: x0 => x0.readText(),
      EI: x0 => globalThis.Sentry.addBreadcrumb(x0),
      EJ: (x0,x1,x2) => x0.createPolicy(x1,x2),
      EK: x0 => x0.current(),
      EL: (x0,x1) => { x0.src = x1 },
      EM: x0 => x0.error,
      EN: x0 => x0.oldVersion,
      EO: x0 => { globalThis.onDmovelAutofillChanged = x0 },
      EP: x0 => x0.geolocation,
      EQ: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      ER: x0 => x0.storageBucket,
      F: Function.prototype.call.bind(BigInt.prototype.toString),
      FB: x0 => new Uint16Array(x0),
      FC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      FD: (x0,x1) => x0.contains(x1),
      FE: x0 => x0.matches,
      FF: x0 => x0.tiltX,
      FG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      FH: x0 => x0.clipboard,
      FI: secondsSinceEpoch => {
        const date = new Date(secondsSinceEpoch * 1000);
        const match = /\((.*)\)/.exec(date.toString());
        if (match == null) {
            // This should never happen on any recent browser.
            return '';
        }
        return match[1];
      },
      FJ: (x0,x1,x2) => x0.createScriptURL(x1,x2),
      FK: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      FL: x0 => x0.duration,
      FM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FN: x0 => x0.target,
      FO: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      FP: x0 => x0.mediaDevices,
      FQ: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      FR: x0 => x0.databaseURL,
      G: s => JSON.stringify(s),
      GB: x0 => new Int32Array(x0),
      GC: (x0,x1) => x0.querySelector(x1),
      GD: x0 => x0.activeElement,
      GE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      GF: x0 => x0.pointerType,
      GG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      GH: (x0,x1) => x0.writeText(x1),
      GI: x0 => x0.devicePixelRatio,
      GJ: x0 => x0.hasChildNodes(),
      GK: x0 => x0.v8BreakIterator,
      GL: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      GM: (x0,x1) => { x0.onsuccess = x1 },
      GN: x0 => x0.transaction,
      GO: x0 => x0.input,
      GP: () => globalThis.PasskeyAuthenticator.init(),
      GQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GR: x0 => x0.apiKey,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      HC: (x0,x1) => x0.item(x1),
      HD: x0 => x0.parentNode,
      HE: f => f.dartFunction,
      HF: x0 => x0.pointerId,
      HG: o => Object.keys(o),
      HH: x0 => x0.unlock(),
      HI: x0 => x0.availWidth,
      HJ: (x0,x1,x2) => x0.insertBefore(x1,x2),
      HK: () => globalThis.Intl,
      HL: (x0,x1) => x0.decode(x1),
      HM: x0 => x0.result,
      HN: (x0,x1) => x0.deleteDatabase(x1),
      HO: x0 => x0.hostElement,
      HP: (x0,x1) => x0[x1],
      HQ: (x0,x1) => x0.prompt(x1),
      HR: x0 => x0.options,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Uint32Array(x0),
      IC: x0 => x0.length,
      ID: x0 => x0.tagName,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IF: x0 => x0.getCoalescedEvents(),
      IG: x0 => x0.state,
      IH: (x0,x1) => x0.lock(x1),
      II: x0 => x0.availHeight,
      IJ: (x0,x1) => x0.append(x1),
      IK: (x0,x1) => x0.segment(x1),
      IL: x0 => x0.image,
      IM: x0 => new Date(x0),
      IN: x0 => x0.indexedDB,
      IO: x0 => x0.location,
      IP: x0 => globalThis.PasskeyAuthenticator.login(x0),
      IQ: x0 => x0.isSkippedMoment(),
      IR: () => globalThis.firebase_core.getApp(),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: x0 => new Float32Array(x0),
      JC: (x0,x1) => x0.querySelectorAll(x1),
      JD: x0 => x0.target,
      JE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      JF: s => s.trimLeft(),
      JG: x0 => x0.hash,
      JH: x0 => x0.orientation,
      JI: x0 => x0.screen,
      JJ: x0 => x0.firstChild,
      JK: x0 => x0.index,
      JL: x0 => x0.close(),
      JM: (x0,x1) => x0.add(x1),
      JN: x0 => x0.decode(),
      JO: (x0,x1) => x0.getModifierState(x1),
      JP: x0 => globalThis.PasskeyAuthenticator.register(x0),
      JQ: x0 => x0.getDismissedReason(),
      JR: () => globalThis.firebase_core.SDK_VERSION,
      K: (string, times) => string.repeat(times),
      KB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      KC: (x0,x1) => x0.getAttribute(x1),
      KD: x0 => x0.clientY,
      KE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      KF: (x0,x1) => x0[x1],
      KG: x0 => x0.state,
      KH: (x0,x1) => x0.querySelector(x1),
      KI: x0 => x0.type,
      KJ: x0 => x0.head,
      KK: x0 => x0.next(),
      KL: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      KM: (x0,x1) => x0.delete(x1),
      KN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      KO: x0 => x0.metaKey,
      KP: () => globalThis.PasskeyAuthenticator.cancelCurrentAuthenticatorOperation(),
      KQ: x0 => x0.isDismissedMoment(),
      KR: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      L: s => new Date(s * 1000).getTimezoneOffset() * 60,
      LB: x0 => new Float64Array(x0),
      LC: x0 => x0.remove(),
      LD: x0 => x0.clientX,
      LE: (o, i) => o[i],
      LF: x0 => x0.index,
      LG: (x0,x1) => x0.go(x1),
      LH: (x0,x1) => { x0.title = x1 },
      LI: x0 => x0.orientation,
      LJ: (x0,x1) => { x0.integrity = x1 },
      LK: x0 => x0.value,
      LL: x0 => new window.ImageDecoder(x0),
      LM: (x0,x1) => globalThis.IDBKeyRange.lowerBound(x0,x1),
      LN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LO: x0 => x0.altKey,
      LP: x0 => x0.baseURI,
      LQ: (x0,x1) => x0.initialize(x1),
      LR: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      M: Date.now,
      MB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      MC: (x0,x1) => x0.appendChild(x1),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: o => o.length,
      MF: s => s.toUpperCase(),
      MG: (x0,x1) => x0.querySelectorAll(x1),
      MH: (x0,x1) => x0.vibrate(x1),
      MI: x0 => x0.deviceMemory,
      MJ: (x0,x1) => { x0.src = x1 },
      MK: x0 => x0.done,
      ML: x0 => x0.name,
      MM: (x0,x1) => globalThis.IDBKeyRange.upperBound(x0,x1),
      MN: (x0,x1,x2) => x0.addEventListener(x1,x2),
      MO: x0 => x0.ctrlKey,
      MP: x0 => x0.document,
      MQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      N: s => printToConsole(s),
      NB: x0 => new ArrayBuffer(x0),
      NC: (x0,x1) => x0.append(x1),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      NF: x0 => x0.pop(),
      NG: (d, digits) => d.toFixed(digits),
      NH: x0 => x0.arrayBuffer(),
      NI: x0 => x0.onLine,
      NJ: x0 => x0.trustedTypes,
      NK: x0 => x0.iterator,
      NL: x0 => x0.repetitionCount,
      NM: (x0,x1) => x0.getKey(x1),
      NN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NO: x0 => x0.isComposing,
      NP: (x0,x1) => x0.querySelector(x1),
      NQ: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11,x12,x13,x14,x15,x16) => ({client_id: x0,auto_select: x1,callback: x2,login_uri: x3,native_callback: x4,cancel_on_tap_outside: x5,prompt_parent_id: x6,nonce: x7,context: x8,state_cookie_domain: x9,ux_mode: x10,allowed_parent_origin: x11,intermediate_iframe_close_callback: x12,itp_support: x13,login_hint: x14,hd: x15,use_fedcm_for_prompt: x16}),
      NR: (x0,x1) => ({createScript: x0,createScriptURL: x1}),
      O: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      OB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      OC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      OD: (x0,x1) => x0.closest(x1),
      OE: x0 => x0.language,
      OF: x0 => x0.flags,
      OG: x0 => x0.maxHeight,
      OH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      OI: x0 => x0.navigator,
      OJ: (x0,x1) => { x0.crossOrigin = x1 },
      OK: () => globalThis.Symbol,
      OL: x0 => x0.frameCount,
      OM: (x0,x1) => x0.index(x1),
      ON: x0 => x0.send(),
      OO: x0 => x0.code,
      OP: (x0,x1) => { x0.id = x1 },
      OQ: x0 => x0.error,
      OR: (x0,x1) => x0.createScriptURL(x1),
      P: o => o === undefined,
      PB: (x0,x1,x2) => new DataView(x0,x1,x2),
      PC: x0 => x0.style,
      PD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      PE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      PF: (a, s) => a.join(s),
      PG: x0 => x0.maxWidth,
      PH: x0 => x0.status,
      PI: x0 => x0.pathname,
      PJ: (x0,x1) => x0.createElement(x1),
      PK: (x0,x1) => new Intl.Segmenter(x0,x1),
      PL: x0 => x0.selectedTrack,
      PM: x0 => x0.name,
      PN: x0 => x0.status,
      PO: x0 => x0.repeat,
      PP: x0 => globalThis.URL.revokeObjectURL(x0),
      PQ: x0 => x0.credential,
      PR: (x0,x1,x2) => x0.createScript(x1,x2),
      Q: o => String(o),
      QB: (o, p) => o[p],
      QC: x0 => x0.debugShowSemanticsNodes,
      QD: (handle) => clearTimeout(handle),
      QE: () => globalThis.window.FinalizationRegistry,
      QF: (x0,x1) => x0.error(x1),
      QG: x0 => x0.minHeight,
      QH: (x0,x1) => x0.fetch(x1),
      QI: x0 => x0.userAgent,
      QJ: x0 => globalThis.setAppLanguage(x0),
      QK: x0 => x0.Segmenter,
      QL: x0 => x0.completed,
      QM: x0 => x0.multiEntry,
      QN: x0 => x0.response,
      QO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QQ: x0 => x0.disableAutoSelect(),
      QR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      R: (x0,x1) => x0.didCreateEngineInitializer(x1),
      RB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      RC: o => o,
      RD: x0 => x0.maxTouchPoints,
      RE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RF: () => globalThis.console,
      RG: x0 => x0.minWidth,
      RH: x0 => x0.content,
      RI: (x0,x1) => x0.matchMedia(x1),
      RJ: (x0,x1,x2) => x0.insertBefore(x1,x2),
      RK: () => new TextDecoder(),
      RL: x0 => x0.ready,
      RM: x0 => x0.unique,
      RN: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      RO: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      RP: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      RQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RR: (o, p) => delete o[p],
      S: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      SC: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      SD: x0 => x0.platform,
      SE: x0 => new window.FinalizationRegistry(x0),
      SF: s => s.trimRight(),
      SG: (x0,x1) => x0.removeProperty(x1),
      SH: x0 => x0.document,
      SI: x0 => x0.matches,
      SJ: x0 => x0.id,
      SK: (map, o, v) => map.set(o, v),
      SL: x0 => x0.tracks,
      SM: x0 => x0.keyPath,
      SN: (x0,x1) => { x0.responseType = x1 },
      SO: (x0,x1,x2) => x0.setAttribute(x1,x2),
      SP: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      SQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SR: (x0,x1) => { x0.text = x1 },
      T: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      TB: o => o.byteOffset,
      TC: (x0,x1) => x0.warn(x1),
      TD: (x0,x1) => x0.contains(x1),
      TE: (x0,x1) => x0.unregister(x1),
      TF: x0 => x0.blur(),
      TG: (x0,x1) => x0.add(x1),
      TH: x0 => new WeakRef(x0),
      TI: x0 => x0.platform,
      TJ: x0 => x0.offsetHeight,
      TK: a => a.pop(),
      TL: () => globalThis.window.ImageDecoder,
      TM: (x0,x1) => x0.get(x1),
      TN: () => new XMLHttpRequest(),
      TO: (x0,x1) => { x0.cursor = x1 },
      TP: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      TQ: (x0,x1,x2) => ({enableHighAccuracy: x0,timeout: x1,maximumAge: x2}),
      TR: (x0,x1) => { x0.text = x1 },
      U: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      UB: o => o.buffer,
      UC: x0 => x0.console,
      UD: (decoder, codeUnits) => decoder.decode(codeUnits),
      UE: x0 => x0.preventDefault(),
      UF: x0 => x0.button,
      UG: x0 => x0.data,
      UH: x0 => x0.deref(),
      UI: (x0,x1) => x0.sendEnvelope(x1),
      UJ: x0 => x0.offsetWidth,
      UK: () => globalThis.dmovelLoader.markFlutterReady(),
      UL: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      UM: (x0,x1) => x0.objectStore(x1),
      UN: (a, l) => a.length = l,
      UO: (x0,x1) => { x0.height = x1 },
      UP: x0 => x0.height,
      UQ: (x0,x1,x2,x3) => x0.getCurrentPosition(x1,x2,x3),
      UR: x0 => x0.trustedTypes,
      V: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      VB: Function.prototype.call.bind(DataView.prototype.getUint8),
      VC: () => globalThis.window,
      VD: () => new TextDecoder("utf-8", {fatal: true}),
      VE: x0 => x0.parent,
      VF: (x0,x1) => x0.prepend(x1),
      VG: (x0,x1) => x0.removeAttribute(x1),
      VH: () => globalThis.WeakRef,
      VI: (x0,x1,x2,x3) => x0.emit(x1,x2,x3),
      VJ: x0 => x0.stopPropagation(),
      VK: () => new FileReader(),
      VL: (a, s, e) => a.slice(s, e),
      VM: x0 => x0.autoIncrement,
      VN: x0 => globalThis.URL.createObjectURL(x0),
      VO: (x0,x1) => { x0.width = x1 },
      VP: x0 => x0.width,
      VQ: x0 => x0.message,
      VR: (x0,x1) => { x0.type = x1 },
      W: x0 => new Promise(x0),
      WB: (b, o) => new DataView(b, o),
      WC: (o, c) => o instanceof c,
      WD: () => new TextDecoder("utf-8", {fatal: false}),
      WE: x0 => x0.timeStamp,
      WF: x0 => x0.parentElement,
      WG: (x0,x1) => { x0.value = x1 },
      WH: (x0,x1) => globalThis.Sentry.setContext(x0,x1),
      WI: () => globalThis.Sentry.getReplay(),
      WJ: x0 => x0.disabled,
      WK: (x0,x1) => x0.readAsArrayBuffer(x1),
      WL: x0 => x0.naturalHeight,
      WM: x0 => x0.keyPath,
      WN: x0 => ({type: x0}),
      WO: (x0,x1) => { x0.display = x1 },
      WP: (x0,x1) => x0.getContext(x1),
      WQ: x0 => x0.code,
      WR: x0 => x0.maxTouchPoints,
      X: (x0,x1,x2) => x0.call(x1,x2),
      XB: (b, o, l) => new DataView(b, o, l),
      XC: (x0,x1) => x0.exec(x1),
      XD: (a, i, v) => a[i] = v,
      XE: (x0,x1) => x0.hasAttribute(x1),
      XF: x0 => x0.innerHeight,
      XG: (x0,x1) => { x0.value = x1 },
      XH: (x0,x1) => globalThis.Sentry.setTag(x0,x1),
      XI: (o, m, a) => o[m].apply(o, a),
      XJ: (x0,x1) => { x0.min = x1 },
      XK: x0 => x0.result,
      XL: x0 => x0.naturalWidth,
      XM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XN: (x0,x1) => new Blob(x0,x1),
      XO: (x0,x1) => { x0.opacity = x1 },
      XP: (x0,x1) => { x0.height = x1 },
      XQ: x0 => x0.speed,
      XR: x0 => x0.hardwareConcurrency,
      Y: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      YB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      YC: x0 => x0.length,
      YD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      YE: x0 => x0.type,
      YF: x0 => x0.innerWidth,
      YG: x0 => x0.value,
      YH: () => new WeakMap(),
      YI: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      YJ: (x0,x1) => { x0.max = x1 },
      YK: () => new XMLHttpRequest(),
      YL: (x0,x1) => x0.createElement(x1),
      YM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      YN: o => o.byteLength,
      YO: x0 => x0.style,
      YP: (x0,x1) => { x0.width = x1 },
      YQ: x0 => x0.heading,
      YR: x0 => x0.vendorSub,
      Z: x0 => new Array(x0),
      ZB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      ZC: (x0,x1) => { x0.lastIndex = x1 },
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: (x0,x1) => x0.getModifierState(x1),
      ZF: x0 => x0.height,
      ZG: x0 => x0.selectionDirection,
      ZH: (x0,x1) => x0.getRandomValues(x1),
      ZI: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      ZJ: (x0,x1) => { x0.disabled = x1 },
      ZK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      ZL: (x0,x1) => { x0.pointerEvents = x1 },
      ZM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZN: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      ZO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZP: x0 => x0.height,
      ZQ: x0 => x0.accuracy,
      ZR: x0 => x0.productSub,
      a: o => [o],
      aB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      aC: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.buttons,
      aF: x0 => x0.width,
      aG: x0 => x0.selectionStart,
      aH: () => globalThis.crypto,
      aI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aJ: (x0,x1) => { x0.scrollLeft = x1 },
      aK: x0 => x0.send(),
      aL: (x0,x1) => { x0.height = x1 },
      aM: (x0,x1) => { x0.oncomplete = x1 },
      aN: x0 => x0.disconnect(),
      aO: x0 => x0.preventDefault(),
      aP: x0 => x0.width,
      aQ: x0 => x0.altitudeAccuracy,
      aR: x0 => x0.product,
      b: (o0, o1) => [o0, o1],
      bB: (t, s) => t.set(s),
      bC: o => o instanceof RegExp,
      bD: (s) => +s,
      bE: x0 => x0.ctrlKey,
      bF: x0 => x0.clientHeight,
      bG: x0 => x0.selectionEnd,
      bH: l => new DataView(new ArrayBuffer(l)),
      bI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bJ: (x0,x1) => { x0.spellcheck = x1 },
      bK: x0 => x0.type,
      bL: (x0,x1) => { x0.width = x1 },
      bM: (x0,x1) => { x0.onabort = x1 },
      bN: x0 => x0.disconnect(),
      bO: x0 => x0.shiftKey,
      bP: (x0,x1) => { x0.src = x1 },
      bQ: x0 => x0.altitude,
      bR: x0 => x0.languages,
      c: (o0, o1, o2) => [o0, o1, o2],
      cB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      cC: x0 => x0.dotAll,
      cD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      cE: x0 => x0.getBoundingClientRect(),
      cF: x0 => x0.clientWidth,
      cG: x0 => x0.value,
      cH: x0 => x0.abort(),
      cI: x0 => x0.body,
      cJ: (x0,x1) => { x0.disabled = x1 },
      cK: x0 => x0.response,
      cL: x0 => x0.style,
      cM: (x0,x1) => { x0.onerror = x1 },
      cN: (x0,x1) => x0.renderButton(x1),
      cO: x0 => x0.metaKey,
      cP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cQ: x0 => x0.timestamp,
      cR: x0 => x0.language,
      d: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      dB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      dC: x0 => x0.unicode,
      dD: s => s.trim(),
      dE: x0 => x0.y,
      dF: x0 => x0.isConnected,
      dG: x0 => x0.selectionDirection,
      dH: (a, i) => a.splice(i, 1),
      dI: () => globalThis.document,
      dJ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      dK: (x0,x1) => { x0.responseType = x1 },
      dL: (x0,x1) => { x0.src = x1 },
      dM: x0 => x0.error,
      dN: (x0,x1,x2) => x0.renderButton(x1,x2),
      dO: x0 => x0.altKey,
      dP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dQ: x0 => x0.longitude,
      dR: x0 => x0.deviceMemory,
      e: (x0,x1,x2) => { x0[x1] = x2 },
      eB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      eC: x0 => x0.ignoreCase,
      eD: x0 => x0.classList,
      eE: x0 => x0.x,
      eF: x0 => x0.head,
      eG: x0 => x0.selectionStart,
      eH: (map, o) => map.get(o),
      eI: () => globalThis.window._flutter_skwasmInstance,
      eJ: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      eK: x0 => x0.vendor,
      eL: () => globalThis.document,
      eM: x0 => x0.name,
      eN: (x0,x1,x2,x3,x4,x5,x6,x7,x8) => ({type: x0,theme: x1,size: x2,text: x3,shape: x4,logo_alignment: x5,width: x6,locale: x7,click_listener: x8}),
      eO: x0 => x0.ctrlKey,
      eP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eQ: x0 => x0.latitude,
      eR: x0 => x0.appVersion,
      f: o => o,
      fB: Function.prototype.call.bind(DataView.prototype.getUint32),
      fC: x0 => x0.multiline,
      fD: x0 => x0.relatedTarget,
      fE: x0 => x0.top,
      fF: (x0,x1) => { x0.content = x1 },
      fG: x0 => x0.selectionEnd,
      fH: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      fI: () => globalThis.window.flutterCanvasKit,
      fJ: (x0,x1) => x0.getContext(x1),
      fK: x0 => x0.size,
      fL: x0 => x0.src,
      fM: (x0,x1) => x0.item(x1),
      fN: () => globalThis.google.accounts.id,
      fO: (x0,x1) => x0.getAttribute(x1),
      fP: (x0,x1) => { x0.onerror = x1 },
      fQ: x0 => x0.coords,
      fR: x0 => x0.appName,
      g: (o, p) => o[p],
      gB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      gC: (string, token) => string.split(token),
      gD: x0 => x0.hasFocus(),
      gE: x0 => x0.left,
      gF: (x0,x1) => { x0.name = x1 },
      gG: (x0,x1) => { x0.name = x1 },
      gH: () => new AbortController(),
      gI: () => globalThis.globalThis,
      gJ: (x0,x1) => { x0.height = x1 },
      gK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      gL: x0 => x0.nextSibling,
      gM: x0 => x0.length,
      gN: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      gO: (x0,x1) => x0.closest(x1),
      gP: (x0,x1) => { x0.oncancel = x1 },
      gQ: x0 => x0.sessionStorage,
      gR: x0 => x0.appCodeName,
      h: () => globalThis,
      hB: Function.prototype.call.bind(DataView.prototype.getInt32),
      hC: o => o instanceof Array,
      hD: x0 => x0.shiftKey,
      hE: x0 => x0.scrollTop,
      hF: (x0,x1) => x0.removeChild(x1),
      hG: (x0,x1) => { x0.placeholder = x1 },
      hH: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      hI: x0 => x0.remove(),
      hJ: (x0,x1) => { x0.width = x1 },
      hK: x0 => x0.arrayBuffer(),
      hL: (x0,x1) => x0.debug(x1),
      hM: x0 => x0.objectStoreNames,
      hN: x0 => new MutationObserver(x0),
      hO: x0 => x0.tagName,
      hP: (x0,x1) => { x0.onchange = x1 },
      hQ: (x0,x1,x2,x3) => x0.decrypt(x1,x2,x3),
      hR: x0 => x0.extraAssets,
      i: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.body,
      iE: x0 => x0.offsetTop,
      iF: x0 => x0.firstChild,
      iG: (x0,x1) => { x0.autocomplete = x1 },
      iH: (x0,x1) => globalThis.fetch(x0,x1),
      iI: (x0,x1) => x0.querySelectorAll(x1),
      iJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      iK: (x0,x1) => { x0.height = x1 },
      iL: () => globalThis.getPwaHostPlatform(),
      iM: (x0,x1,x2) => x0.transaction(x1,x2),
      iN: x0 => ({childList: x0}),
      iO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iP: x0 => x0.type,
      iQ: x0 => x0.subtle,
      iR: x0 => x0.fontManifest,
      j: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jB: o => o instanceof Uint16Array,
      jC: a => a.length,
      jD: x0 => x0.visibilityState,
      jE: x0 => x0.scrollLeft,
      jF: x0 => x0.viewConstraints,
      jG: (x0,x1) => { x0.type = x1 },
      jH: (x0,x1) => x0.get(x1),
      jI: (x0,x1) => x0.item(x1),
      jJ: x0 => x0.height,
      jK: (x0,x1) => { x0.width = x1 },
      jL: () => globalThis.triggerPwaInstall(),
      jM: x0 => x0.key,
      jN: (x0,x1,x2) => x0.observe(x1,x2),
      jO: (x0,x1,x2) => x0.setItem(x1,x2),
      jP: x0 => x0.lastModified,
      jQ: x0 => x0.crypto,
      jR: x0 => x0.assetManifest,
      k: (x0,x1) => ({addView: x0,removeView: x1}),
      kB: Function.prototype.call.bind(DataView.prototype.getUint16),
      kC: (x0,x1) => x0.test(x1),
      kD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      kE: x0 => x0.offsetLeft,
      kF: x0 => x0.hostElement,
      kG: (x0,x1) => { x0.name = x1 },
      kH: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      kI: x0 => x0.length,
      kJ: x0 => x0.width,
      kK: x0 => x0.convertToBlob(),
      kL: () => globalThis.isPwaInstallAvailable(),
      kM: x0 => x0.value,
      kN: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      kO: x0 => x0.localStorage,
      kP: x0 => x0.name,
      kQ: x0 => x0.isSecureContext,
      kR: x0 => x0.buildConfig,
      l: (l, r) => l === r,
      lB: o => o instanceof Int16Array,
      lC: x0 => x0.userAgent,
      lD: x0 => x0.disconnect(),
      lE: x0 => x0.offsetParent,
      lF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lG: (x0,x1) => { x0.placeholder = x1 },
      lH: (x0,x1) => x0.forEach(x1),
      lI: () => globalThis.Sentry.close(),
      lJ: x0 => x0.rasterEndMilliseconds,
      lK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      lL: (x0,x1) => globalThis.dmovelDownloadAsset(x0,x1),
      lM: x0 => x0.openCursor(),
      lN: x0 => new ResizeObserver(x0),
      lO: (x0,x1) => x0.getItem(x1),
      lP: (x0,x1) => x0.item(x1),
      lQ: (x0,x1,x2,x3,x4,x5,x6,x7) => x0.unwrapKey(x1,x2,x3,x4,x5,x6,x7),
      lR: x0 => x0.length,
      m: x0 => x0.random(),
      mB: Function.prototype.call.bind(DataView.prototype.getInt16),
      mC: x0 => x0.navigator,
      mD: x0 => new Intl.Locale(x0),
      mE: x0 => x0.offsetY,
      mF: x0 => ({runApp: x0}),
      mG: (x0,x1) => { x0.scrollTop = x1 },
      mH: x0 => x0.name,
      mI: (o, p, v) => o[p] = v,
      mJ: x0 => x0.rasterStartMilliseconds,
      mK: (x0,x1) => x0.getContext(x1),
      mL: () => globalThis.isPwaInstalled(),
      mM: (x0,x1) => x0.openCursor(x1),
      mN: (x0,x1) => x0.observe(x1),
      mO: (x0,x1) => x0.key(x1),
      mP: x0 => x0.length,
      mQ: (x0,x1,x2,x3,x4,x5) => x0.importKey(x1,x2,x3,x4,x5),
      mR: x0 => x0.getReader(),
      n: o => o,
      nB: o => o instanceof Uint8ClampedArray,
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: x0 => x0.region,
      nE: x0 => x0.offsetX,
      nF: (x0,x1) => x0.requestAnimationFrame(x1),
      nG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      nH: x0 => x0.statusText,
      nI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      nJ: x0 => x0.imageBitmaps,
      nK: (x0,x1) => new OffscreenCanvas(x0,x1),
      nL: x0 => x0.message,
      nM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nN: x0 => x0.height,
      nO: x0 => x0.length,
      nP: x0 => x0.files,
      nQ: (x0,x1,x2,x3) => x0.generateKey(x1,x2,x3),
      nR: x0 => x0.value,
      o: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      oC: Object.is,
      oD: x0 => x0.script,
      oE: (o, p, r) => o.replace(p, () => r),
      oF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      oH: x0 => x0.url,
      oI: x0 => globalThis.Sentry.init(x0),
      oJ: x0 => x0.canvasKitMaximumSurfaces,
      oK: x0 => x0.allocationSize(),
      oL: x0 => x0.name,
      oM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      oN: x0 => x0.width,
      oO: (x0,x1) => x0.removeItem(x1),
      oP: (x0,x1) => x0.replaceChildren(x1),
      oQ: (x0,x1,x2,x3,x4) => x0.wrapKey(x1,x2,x3,x4),
      oR: x0 => x0.done,
      p: () => globalThis.Math,
      pB: Function.prototype.call.bind(DataView.prototype.setInt32),
      pC: x0 => x0.vendor,
      pD: x0 => x0.language,
      pE: (o, p, r) => o.replaceAll(p, () => r),
      pF: x0 => x0.now(),
      pG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      pH: x0 => x0.status,
      pI: () => new Sentry.getClient(),
      pJ: (handle) => clearInterval(handle),
      pK: (x0,x1) => x0.copyTo(x1),
      pL: x0 => x0.close(),
      pM: x0 => x0.continue(),
      pN: x0 => x0.contentRect,
      pO: x0 => ({name: x0}),
      pP: x0 => x0.click(),
      pQ: (x0,x1,x2) => x0.exportKey(x1,x2),
      pR: x0 => x0.read(),
      q: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      qB: Function.prototype.call.bind(DataView.prototype.setUint32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.languages,
      qE: x0 => x0.deltaMode,
      qF: x0 => x0.performance,
      qG: x0 => x0.keyCode,
      qH: x0 => x0.getReader(),
      qI: x0 => x0.getOptions(),
      qJ: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      qK: (x0,x1) => x0.toDataURL(x1),
      qL: (x0,x1) => x0.postMessage(x1),
      qM: x0 => x0.primaryKey,
      qN: x0 => x0.addedNodes,
      qO: (x0,x1) => x0.query(x1),
      qP: (x0,x1) => { x0.accept = x1 },
      qQ: (x0,x1) => x0.getRandomValues(x1),
      qR: x0 => x0.body,
      r: b => !!b,
      rB: Function.prototype.call.bind(DataView.prototype.setInt16),
      rC: (x0,x1) => { x0.id = x1 },
      rD: (x0,x1) => x0.observe(x1),
      rE: x0 => x0.deltaY,
      rF: () => typeof dartUseDateNowForTicks !== "undefined",
      rG: (x0,x1) => x0.scrollIntoView(x1),
      rH: x0 => x0.read(),
      rI: (x0,x1) => { x0.name = x1 },
      rJ: () => Date.now(),
      rK: x0 => x0.displayHeight,
      rL: x0 => new BroadcastChannel(x0),
      rM: x0 => x0.delete(),
      rN: x0 => x0.firstElementChild,
      rO: x0 => x0.state,
      rP: (x0,x1) => { x0.multiple = x1 },
      rQ: (x0,x1,x2,x3) => x0.encrypt(x1,x2,x3),
      rR: x0 => x0.assetBase,
      s: () => globalThis.document,
      sB: Function.prototype.call.bind(DataView.prototype.setUint16),
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      sE: x0 => x0.deltaX,
      sF: () => Date.now(),
      sG: x0 => x0.multiViewEnabled,
      sH: x0 => x0.value,
      sI: (x0,x1) => { x0.sdk = x1 },
      sJ: x0 => x0.debugSkipFontRetryDelay,
      sK: x0 => x0.format,
      sL: (x0,x1) => x0.put(x1),
      sM: x0 => x0.openCursor(),
      sN: () => globalThis.dmovelSubmitAutofillForm(),
      sO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sP: (x0,x1) => { x0.type = x1 },
      sQ: () => globalThis.removeSplashFromWeb(),
      sR: x0 => x0.loader,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.setUint8),
      tC: x0 => x0.nonce,
      tD: x0 => new ResizeObserver(x0),
      tE: x0 => x0.wheelDeltaY,
      tF: () => 1000 * performance.now(),
      tG: (x0,x1) => x0.replaceWith(x1),
      tH: x0 => x0.done,
      tI: x0 => x0.sdk,
      tJ: x0 => new Uint8Array(x0),
      tK: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      tL: (x0,x1,x2) => x0.put(x1,x2),
      tM: (x0,x1) => { x0.onmessage = x1 },
      tN: (x0,x1) => globalThis.dmovelStoreCredential(x0,x1),
      tO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tP: (x0,x1) => x0.debug(x1),
      tQ: x0 => x0.measurementId,
      tR: () => globalThis._flutter,
      u: (x0,x1) => x0.focus(x1),
      uB: Function.prototype.call.bind(DataView.prototype.setInt8),
      uC: () => globalThis.window.flutterConfiguration,
      uD: (x0,x1) => x0.getPropertyValue(x1),
      uE: x0 => x0.wheelDeltaX,
      uF: (a, l) => a.length = l,
      uG: (x0,x1) => { x0.className = x1 },
      uH: x0 => x0.cancel(),
      uI: () => globalThis.Sentry.globalHandlersIntegration(),
      uJ: (x0,x1,x2) => x0.set(x1,x2),
      uK: x0 => x0.data,
      uL: x0 => x0.getTime(),
      uM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uN: (x0,x1) => globalThis.dmovelSetAutofillValues(x0,x1),
      uO: (x0,x1,x2) => x0.getCurrentPosition(x1,x2),
      uP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uQ: x0 => x0.appId,
      v: () => ({}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt8),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: x0 => globalThis.parseFloat(x0),
      vE: x0 => x0.bottom,
      vF: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      vG: (x0,x1) => { x0.tabIndex = x1 },
      vH: x0 => x0.body,
      vI: () => globalThis.Sentry.dedupeIntegration(),
      vJ: x0 => x0.buffer,
      vK: x0 => x0.naturalHeight,
      vL: x0 => globalThis.Object.keys(x0),
      vM: x0 => x0.data,
      vN: () => globalThis.dmovelStopAutofill(),
      vO: () => globalThis.Notification.requestPermission(),
      vP: (x0,x1) => x0.createScriptURL(x1),
      vQ: x0 => x0.messagingSenderId,
      w: (o, p, v) => o[p] = v,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      wC: (x0,x1) => x0.createElement(x1),
      wD: (x0,x1) => x0.getComputedStyle(x1),
      wE: x0 => x0.right,
      wF: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      wG: (x0,x1) => { x0.action = x1 },
      wH: x0 => x0.headers,
      wI: () => globalThis.Sentry.httpContextIntegration(),
      wJ: x0 => x0.wasmMemory,
      wK: x0 => x0.naturalWidth,
      wL: x0 => globalThis.Object.getPrototypeOf(x0),
      wM: (x0,x1,x2) => x0.open(x1,x2),
      wN: () => globalThis.dmovelGetCredential(),
      wO: x0 => ({video: x0}),
      wP: (x0,x1) => x0.appendChild(x1),
      wQ: x0 => x0.authDomain,
      x: () => [],
      xB: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      xC: x0 => x0.scale,
      xD: x0 => x0.documentElement,
      xE: x0 => x0.clientY,
      xF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      xG: (x0,x1) => { x0.method = x1 },
      xH: x0 => x0.signal,
      xI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xJ: () => globalThis.window._flutter_skwasmInstance,
      xK: x0 => x0.displayWidth,
      xL: (o, a) => o === a,
      xM: (x0,x1) => x0.open(x1),
      xN: x0 => globalThis.dmovelCredentialId(x0),
      xO: (x0,x1) => x0.getUserMedia(x1),
      xP: (x0,x1) => { x0.nonce = x1 },
      xQ: x0 => x0.projectId,
      y: (a, i) => a.push(i),
      yB: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      yC: x0 => x0.visualViewport,
      yD: x0 => x0.computedStyleMap(),
      yE: x0 => x0.clientX,
      yF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      yG: (x0,x1) => { x0.noValidate = x1 },
      yH: x0 => x0.origin,
      yI: (x0,x1) => ({block: x0,beforeAddRecordingEvent: x1}),
      yJ: x0 => x0.fontFallbackBaseUrl,
      yK: x0 => x0.close(),
      yL: () => globalThis.Object.prototype,
      yM: x0 => x0.name,
      yN: x0 => globalThis.dmovelCredentialPassword(x0),
      yO: x0 => x0.getVideoTracks(),
      yP: x0 => x0.nonce,
      yQ: x0 => x0.name,
      z: x0 => new Int8Array(x0),
      zB: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      zC: x0 => x0.devicePixelRatio,
      zD: (x0,x1) => x0.get(x1),
      zE: x0 => x0.changedTouches,
      zF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      zG: x0 => x0.click(),
      zH: x0 => x0.location,
      zI: x0 => globalThis.Sentry.replayIntegration(x0),
      zJ: (x0,x1,x2) => x0.slice(x1,x2),
      zK: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      zL: x0 => x0.length,
      zM: x0 => x0.abort(),
      zN: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      zO: x0 => x0.stop(),
      zP: (x0,x1) => { x0.src = x1 },
      zQ: x0 => x0.message,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{},n=(new e.Error).stack;n&&(e._sentryDebugIds=e._sentryDebugIds||{},e._sentryDebugIds[n]="3ff5618d-c25e-57fa-b59b-1651b1f47b5b")}catch(e){}}();
//# debugId=3ff5618d-c25e-57fa-b59b-1651b1f47b5b
