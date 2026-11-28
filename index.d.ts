import net = require('net');
import tls = require('tls');
import https = require('https');
import http = require('http');
import events = require('events');
import Stream = require('stream');
import WebSocket = require('isomorphic-ws');

import * as connect from 'connect';

type ConstructorOf<Proto, CtorArgs extends unknown[]> = {
  (...args: CtorArgs): Proto;
  new (...args: CtorArgs): Proto;
  prototype: Proto;
};

export interface UtilsJSONParseOptions {
  reviver?: Function;
  delimiter?: string;
}

export interface UtilsJSONStringifyOptions {
  replacer?: Function;
}

export type JSONRPCVersion = 1 | 2;

export interface GenerateRequestOptions {
  version?: JSONRPCVersion;
  notificationIdNull?: boolean;
  generator?: IDGenerator;
}

export type JSONRPCParams = Array<unknown> | object;

export interface GeneratedRequest {
  jsonrpc?: '2.0';
  method: string;
  params?: JSONRPCParams;
}

export type IDGenerator = (request: GeneratedRequest, options: GenerateRequestOptions) => JSONRPCIDLike;

type ParseStreamOnRequest = (err?: Error, data?: unknown) => void;
type ParseBodyCallback = (err?: Error, obj?: unknown) => void;

export declare class Utils {
  static request(
    method: string,
    params?: RequestParamsLike,
    id?: JSONRPCIDLike | null,
    options?: GenerateRequestOptions
  ): JSONRPCRequest;

  static response(
    error: unknown,
    result: JSONRPCResultLike | undefined | null,
    id: JSONRPCIDLike | null | undefined,
    version: 1
  ): JSONRPCVersionOneResponse;
  static response(
    error: JSONRPCError | undefined | null,
    result: JSONRPCResultLike | undefined | null,
    id: JSONRPCIDLike | null | undefined,
    version?: 2
  ): JSONRPCVersionTwoResponse;
  static response(
    error: JSONRPCError | undefined | null,
    result: JSONRPCResultLike | undefined | null,
    id: JSONRPCIDLike | null | undefined,
    version: JSONRPCVersion
  ): JSONRPCResponse;

  static generateId(): string;

  static merge(...objs: object[]): object;

  static parseStream(stream: Stream, options: UtilsJSONParseOptions, onRequest: ParseStreamOnRequest): void;

  static parseBody(stream: Stream, options: UtilsJSONParseOptions, callback: ParseBodyCallback): void;

  static getHttpListener(self: http.Server, server: Server): Function;

  static isContentType(request: http.IncomingMessage, typ: string): boolean;

  static isMethod(request: http.IncomingMessage, method: string): boolean;

  static walk(obj: object, key: string, fn: (key: string, value: unknown) => unknown): unknown;

  static once<T extends (...args: never[]) => unknown>(fn: T): T;

  static isPlainObject(obj: unknown): boolean;

  static toArray(obj: unknown): Array<unknown>;

  static toPlainObject(obj: unknown): object;

  static pick(obj: object, keys: string[]): object;

  static JSON: UtilsJSON;

  static Request: UtilsRequest;

  static Response: UtilsResponse;
}

// lowercase Utils
export declare class utils extends Utils {}

type UtilsJSON = {
  parse<T = unknown>(
    str: string,
    options: UtilsJSONParseOptions | null | undefined,
    callback: (err?: Error, obj?: T) => void
  ): void;
  stringify(
    obj: unknown,
    options: UtilsJSONStringifyOptions | null | undefined,
    callback: (err?: Error, str?: string) => void
  ): void;
};

type UtilsRequest = {
  isBatch(request: unknown): boolean;
  isNotification(request: unknown): boolean;
  isValidVersionTwoRequest(request: unknown): boolean;
  isValidVersionOneRequest(request: unknown): boolean;
  isValidRequest(request: unknown, version?: number): boolean;
};

type UtilsResponse = {
  isValidError(error: unknown, version?: number): boolean;
  isValidResponse(response: unknown, version?: number): boolean;
};

export type RequestParamsLike = JSONRPCParams | null | undefined;

export interface JSONRPCError {
  code: number;
  message: string;
  data?: unknown;
}

export type JSONRPCErrorLike = Error | JSONRPCError;

export interface JSONRPCVersionOneRequest {
  method: string;
  params: Array<unknown>;
  id: JSONRPCIDLike | null;
}

export interface JSONRPCVersionTwoRequest {
  jsonrpc: '2.0';
  method: string;
  params?: JSONRPCParams;
  id?: JSONRPCIDLike | null;
}

export type JSONRPCRequest = JSONRPCVersionOneRequest | JSONRPCVersionTwoRequest;

export interface JSONRPCVersionOneResponseWithResult {
  result: JSONRPCResultLike;
  error: null;
  id: JSONRPCIDLike | null;
}

export interface JSONRPCVersionOneResponseWithError {
  result: null;
  error: unknown;
  id: JSONRPCIDLike | null;
}

export type JSONRPCVersionOneResponse = JSONRPCVersionOneResponseWithError | JSONRPCVersionOneResponseWithResult;

export interface JSONRPCVersionTwoResponseWithResult {
  jsonrpc: '2.0';
  result: JSONRPCResultLike;
  id: JSONRPCIDLike | null;
}

export interface JSONRPCVersionTwoResponseWithError {
  jsonrpc: '2.0';
  error: JSONRPCError;
  id: JSONRPCIDLike | null;
}

export type JSONRPCVersionTwoResponse = JSONRPCVersionTwoResponseWithResult | JSONRPCVersionTwoResponseWithError;

export type JSONRPCResponseWithError = JSONRPCVersionOneResponseWithError | JSONRPCVersionTwoResponseWithError;
export type JSONRPCResponseWithResult = JSONRPCVersionOneResponseWithResult | JSONRPCVersionTwoResponseWithResult;
export type JSONRPCResponse = JSONRPCVersionOneResponse | JSONRPCVersionTwoResponse;
export type JSONRPCBatchResponse = Array<JSONRPCResponse>;
export type ServerCallResponse = JSONRPCResponseWithResult | JSONRPCBatchResponse | undefined;

export type JSONRPCIDLike = number | string;

export type JSONRPCRequestLike = JSONRPCRequest | string;

export type JSONRPCResultLike = unknown;

export interface JSONRPCCallbackTypePlain {
  (err?: Error | null, response?: JSONRPCResponse): void;
}

export interface JSONRPCCallbackTypeSugared {
  (err?: Error | null, error?: unknown, result?: JSONRPCResultLike): void;
}

export type JSONRPCCallbackType = JSONRPCCallbackTypePlain | JSONRPCCallbackTypeSugared;

export interface JSONRPCCallbackTypeBatchPlain {
  (err?: Error | null, responses?: JSONRPCBatchResponse): void;
}

export interface JSONRPCCallbackTypeBatchSugared {
  (err?: Error | null, errors?: Array<JSONRPCResponseWithError>, results?: Array<JSONRPCResponseWithResult>): void;
}

export type JSONRPCCallbackTypeBatch = JSONRPCCallbackTypeBatchPlain | JSONRPCCallbackTypeBatchSugared;

export type MethodExecuteCallbackType = (err?: unknown, result?: JSONRPCResultLike) => void;

export interface MethodHandler {
  (this: Server, args: RequestParamsLike, callback: MethodExecuteCallbackType): void;
}

export interface MethodHandlerContext {
  (this: Server, args: RequestParamsLike, context: object, callback: MethodExecuteCallbackType): void;
}

export type MethodHandlerType = MethodHandlerContext | MethodHandler;
export type MethodOptionsParamsLike = Array<unknown> | Object | object;

export interface MethodOptions {
  handler?: MethodHandlerType;
  useContext?: boolean;
  params?: MethodOptionsParamsLike;
}

type MethodConstructor = ConstructorOf<
  Method,
  [options: MethodOptions] | [handler?: MethodHandlerType, options?: MethodOptions]
>;

export interface Method {
  getHandler(): MethodHandlerType;
  setHandler(handler: MethodHandlerType): void;
  execute(server: Server, requestParams: RequestParamsLike, callback: MethodExecuteCallbackType): unknown;
  execute(
    server: Server,
    requestParams: RequestParamsLike,
    context: object,
    callback: MethodExecuteCallbackType
  ): unknown;
}

export declare const Method: MethodConstructor;

export type method = Method;
export declare const method: MethodConstructor;

export type MethodLike = Function | Method | Client;

export type ServerRouterFunction = (this: Server, method: string, params: RequestParamsLike) => MethodLike | undefined;

export interface ServerOptions {
  useContext?: boolean;
  params?: MethodOptionsParamsLike;
  version?: JSONRPCVersion;
  reviver?: JSONParseReviver;
  replacer?: JSONStringifyReplacer;
  encoding?: string;
  router?: ServerRouterFunction;
  methodConstructor?: Function;
  maxBatchLength?: number;
}

export type ServerCallCallbackType = (
  err?: JSONRPCResponseWithError | null,
  response?: JSONRPCResponseWithResult
) => void;
export type ServerBatchCallCallbackType = (
  err?: JSONRPCResponseWithError | null,
  response?: JSONRPCBatchResponse
) => void;

export interface MethodMap {
  [methodName: string]: Method | Client;
}

type ServerConstructor = ConstructorOf<
  Server,
  [methods?: { [methodName: string]: MethodLike }, options?: ServerOptions]
> & {
  errors: { [errorName: string]: number };
  errorMessages: { [errorMessage: string]: string };
  interfaces: { [interfaces: string]: Function };
};

export interface Server extends events.EventEmitter {
  _methods: MethodMap;
  options: ServerOptions;
  errorMessages: { [errorMessage: string]: string };

  http(options?: HttpServerOptions): HttpServer;
  https(options?: HttpsServerOptions): HttpsServer;
  tcp(options?: TcpServerOptions): TcpServer;
  tls(options?: TlsServerOptions): TlsServer;
  websocket(options: WebsocketServerOptions): WebSocket.Server;
  middleware(options?: MiddlewareServerOptions): connect.HandleFunction;

  method(name: string, definition: MethodLike): void;
  methods(methods: { [methodName: string]: MethodLike }): void;
  hasMethod(name: string): boolean;
  removeMethod(name: string): void;
  getMethod(name: string): MethodLike | undefined;
  error(code?: number, message?: string | null, data?: unknown): JSONRPCError;
  call(request: JSONRPCRequestLike, originalCallback?: ServerCallCallbackType): void;
  call(request: JSONRPCRequestLike, context: object, originalCallback?: ServerCallCallbackType): void;
  call(request: Array<JSONRPCRequestLike>, originalCallback?: ServerBatchCallCallbackType): void;
  call(request: Array<JSONRPCRequestLike>, context: object, originalCallback?: ServerBatchCallCallbackType): void;
  callp(request: JSONRPCRequest, context?: object): Promise<JSONRPCResponseWithResult | undefined>;
  callp(request: Array<JSONRPCRequestLike>, context?: object): Promise<JSONRPCBatchResponse | undefined>;
  callp(request: string, context?: object): Promise<ServerCallResponse>;
}

export declare const Server: ServerConstructor;

export type server = Server;
export declare const server: ServerConstructor;

export interface MiddlewareServerOptions extends ServerOptions {
  end?: boolean;
}

export interface HttpServerOptions extends ServerOptions {}

declare class HttpServer extends http.Server {
  constructor(server: Server, options?: HttpServerOptions);
}

export interface HttpsServerOptions extends ServerOptions, https.ServerOptions {}

declare class HttpsServer extends https.Server {
  constructor(server: Server, options?: HttpsServerOptions);
}

export interface TcpServerOptions extends ServerOptions {
  delimiter?: string;
}

declare class TcpServer extends net.Server {
  constructor(server: Server, options?: TcpServerOptions);
}

export interface TlsServerOptions extends ServerOptions, tls.TlsOptions {
  delimiter?: string;
}

declare class TlsServer extends tls.Server {
  constructor(server: Server, options?: TlsServerOptions);
}

export interface WebsocketServerOptions extends ServerOptions, WebSocket.ServerOptions {
  wss?: WebSocket.Server;
}

type JSONParseReviver = (key: string, value: unknown) => unknown;
type JSONStringifyReplacer = (key: string, value: unknown) => unknown;

export interface ClientOptions {
  version?: JSONRPCVersion;
  reviver?: JSONParseReviver;
  replacer?: JSONStringifyReplacer;
  generator?: IDGenerator;
  notificationIdNull?: boolean;
}

export interface HttpClientOptions extends ClientOptions, http.RequestOptions {
  encoding?: string;
}

export interface TlsClientOptions extends ClientOptions, tls.ConnectionOptions {
  delimiter?: string;
  encoding?: string;
}

export interface TcpClientOptions extends ClientOptions, net.TcpSocketConnectOpts {
  delimiter?: string;
  encoding?: string;
}

export interface HttpsClientOptions extends ClientOptions, https.RequestOptions {
  encoding?: string;
}

declare class HttpClient extends Client {}
declare class HttpsClient extends Client {}
declare class TcpClient extends Client {}
declare class TlsClient extends Client {}

export interface WebsocketClientOptions extends ClientOptions {
  url?: string;
  ws?: WebSocket;
  timeout?: number;
}

export interface WebsocketClient extends Client {
  ws: WebSocket;
  unlisten(): void;
}

type HttpClientConstructor = ConstructorOf<HttpClient, [options?: HttpClientOptions | string]>;
type HttpsClientConstructor = ConstructorOf<HttpsClient, [options?: HttpsClientOptions | string]>;
type TcpClientConstructor = ConstructorOf<TcpClient, [options?: TcpClientOptions | string]>;
type TlsClientConstructor = ConstructorOf<TlsClient, [options?: TlsClientOptions | string]>;
type WebsocketClientConstructor = ConstructorOf<WebsocketClient, [options?: WebsocketClientOptions]>;

export type BrowserClientCallServerCallback = (err?: Error | null, response?: string) => void;
export type BrowserClientCallServerFunction = (request: string, callback: BrowserClientCallServerCallback) => void;

export interface BrowserClient {
  request(
    method: string,
    params?: RequestParamsLike,
    id?: JSONRPCIDLike | null,
    callback?: JSONRPCCallbackType
  ): JSONRPCRequest;
  request(method: string, params: RequestParamsLike, callback?: JSONRPCCallbackType): JSONRPCRequest;
  request(request: JSONRPCRequest, callback: JSONRPCCallbackType): JSONRPCRequest;
  request(method: Array<JSONRPCRequestLike>, callback: JSONRPCCallbackTypeBatch): Array<JSONRPCRequest>;
}

export type BrowserClientConstructor = ConstructorOf<
  BrowserClient,
  [callServer: BrowserClientCallServerFunction, options?: ClientOptions]
>;

export interface ServerLike {
  call(request: JSONRPCRequestLike, callback?: ServerCallCallbackType): void;
  call(request: Array<JSONRPCRequestLike>, callback?: ServerBatchCallCallbackType): void;
}

export type ClientConstructor = ConstructorOf<
  Client,
  [] | [options: ClientOptions] | [server: ServerLike, options?: ClientOptions]
> & {
  http: HttpClientConstructor;
  https: HttpsClientConstructor;
  tcp: TcpClientConstructor;
  tls: TlsClientConstructor;
  websocket: WebsocketClientConstructor;
  browser: BrowserClientConstructor;
};

export interface Client extends events.EventEmitter {
  server?: ServerLike;
  request(
    method: string,
    params?: RequestParamsLike,
    id?: JSONRPCIDLike | null,
    callback?: JSONRPCCallbackType
  ): JSONRPCRequest;
  request(method: string, params: RequestParamsLike, callback?: JSONRPCCallbackType): JSONRPCRequest;
  request(request: JSONRPCRequest, callback: JSONRPCCallbackType): JSONRPCRequest;
  request(method: Array<JSONRPCRequestLike>, callback: JSONRPCCallbackTypeBatch): Array<JSONRPCRequest>;
}

export declare const Client: ClientConstructor;

export type client = Client;
export declare const client: ClientConstructor;
