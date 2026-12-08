# Netflix Streaming, Offline Downloads and HTTP Protocols

This is a simplified, interview-friendly Netflix-style architecture. Netflix's exact internal implementation can change, but the networking concepts are general.

## The easiest memory example

> Streaming is drinking from a running tap. Downloading is filling a tank and using the water later.

Both can receive bytes through HTTP from a CDN. The difference is what the client does with those bytes.

## Netflix-style streaming

**Definition:** Playing a video while the client continuously downloads its upcoming pieces.

```text
Netflix app
   -> authenticate user and request playback
Playback service
   -> authorize title and return playback metadata/manifest
Open Connect CDN
   -> deliver small encrypted video/audio segments over HTTPS
Player buffer
   -> decode a few seconds ahead and display the video
```

### Streaming flow

1. The user presses **Play**.
2. The backend checks the account, plan, profile, region, device and title rights.
3. It returns playback metadata, commonly called a **manifest**.
4. The manifest describes available video, audio, subtitle and quality choices.
5. The player requests small media **segments** from a nearby CDN server.
6. It stores a few seconds in a temporary **buffer**.
7. Adaptive Bitrate Streaming chooses the next quality using network and device conditions.
8. DRM authorizes and decrypts the protected media for playback.
9. Played segments are normally discarded from the temporary buffer.

```text
Fast/stable network  -> request higher-bitrate segments
Slow/unstable network -> request lower-bitrate segments
Network recovers      -> increase quality again
```

Netflix calls its content-delivery network **Open Connect**. Its appliances can be placed inside or near ISP networks so video bytes travel a shorter distance to the viewer.

## Netflix-style offline download

**Definition:** Saving encrypted media and an offline playback licence on a supported device so it can be watched later without continuous internet access.

```text
User presses Download
   -> check account, device and download rights
   -> select download quality
   -> download encrypted media through HTTPS/CDN
   -> persist media + metadata + offline DRM licence
   -> play locally after checking the licence
```

### Download flow

1. The app checks whether the title and device permit downloads.
2. The user or app chooses a download quality.
3. Encrypted video, audio and subtitles are downloaded to protected application storage.
4. Progress is persisted so a failed download can be resumed.
5. An offline DRM licence binds playback to an authorized account/device and may include an expiry.
6. During offline playback, bytes come from device storage rather than the CDN.
7. The app reconnects later to renew rights or synchronize download state when required.

The saved data is not normally an unrestricted MP4 file. DRM prevents it from simply being copied and played in another application.

## Streaming versus download

| Feature | Streaming | Offline download |
| --- | --- | --- |
| Internet | Needed throughout playback | Needed to download and sometimes renew the licence |
| Local data | Small temporary buffer | Persistent encrypted media |
| Quality | Can change during playback | Usually selected before downloading |
| Start | Starts after a small buffer | Must save enough data first |
| CDN | Supplies upcoming segments continuously | Supplies the content before offline playback |
| DRM | Online/session playback licence | Device-bound offline licence |
| After playback | Buffer is normally discarded | Download remains until deleted or expired |

Important:

> Streaming and download can both use HTTPS. “Streaming” describes how the application consumes media, not a separate transport protocol.

---

# HTTP Protocol Comparison

![HTTP 1.0, HTTP 1.1, HTTP 2 and HTTP 3 protocol-layer comparison](images/http-protocol-comparison.png)

*Reference image: HTTP semantics remain familiar while framing and the transport layer evolve.*

## First understand the protocol stack

Each layer has one job:

```text
Application meaning        HTTP
Security                   TLS
Transport                  TCP or QUIC over UDP
Addressing and routing     IP
Physical delivery          Wi-Fi, Ethernet, fibre, cellular, etc.
```

Memory analogy:

```text
HTTP = what the order says
TLS  = locked, tamper-evident packaging
TCP  = reliable, ordered courier
QUIC = secure courier with multiple independent lanes
UDP  = basic addressed envelopes used by QUIC
IP   = addresses and route between cities
```

Before connecting, **DNS** normally translates a hostname such as `example.com` into an IP address. DNS finds the address; HTTP defines the conversation with the service at that address.

### Do not confuse these data units

| Term | Meaning |
| --- | --- |
| HTTP message | A complete request or response with control data, fields and optional content |
| HTTP/2 or HTTP/3 frame | A small protocol unit belonging to an HTTP stream |
| QUIC packet | A protected QUIC transmission that can carry stream/control frames |
| UDP datagram | The unit UDP sends underneath QUIC |
| IP packet | The routable network-layer unit |
| Media segment | A small piece of encoded video/audio requested by the player |

## HTTP semantics versus syntax

This is the central point of the image.

### Semantics: what a message means

HTTP semantics include:

- Request methods such as `GET`, `POST`, `PUT` and `DELETE`
- Status codes such as `200`, `206`, `401`, `404` and `500`
- Header fields such as `Content-Type`, `Authorization`, `Cache-Control` and `Range`
- The target URL and request/response content

These meanings are shared across modern HTTP versions. A `GET` still means “retrieve this representation” whether it travels using HTTP/1.1, HTTP/2 or HTTP/3.

### Syntax/wire format: how the message becomes bytes

```text
HTTP/1.x -> human-readable start lines and headers
HTTP/2   -> binary frames carried in streams over TCP
HTTP/3   -> HTTP/3 frames carried in QUIC streams over UDP/IP
```

An application normally uses the same URL, method and status codes without caring which wire format the connection negotiated.

## HTTP/1.0

```text
HTTP/1.0 -> optional TLS -> TCP -> IP
```

Important points:

- Text-based request and response format.
- A separate TCP connection per request was common.
- A page with many resources therefore paid repeated connection setup costs.
- A non-standard `Keep-Alive` extension was later used to reuse connections.
- It introduced recognizable methods, response codes and header fields, but had fewer standardized capabilities than HTTP/1.1.

Memory:

> HTTP/1.0 is like hiring a new delivery van for nearly every package.

## HTTP/1.1

```text
HTTP/1.1 -> optional TLS -> TCP -> IP
```

Important improvements:

- Persistent connections are the default: multiple requests can reuse one TCP connection.
- The `Host` header supports many websites on one IP address.
- Chunked transfer coding allows content to be sent without knowing the final length first.
- Improved caching, conditional requests and range requests.
- HTTP pipelining could send several requests without waiting, but responses still had to return in order and it was rarely practical in browsers.
- Browsers often opened several TCP connections per origin to work around request blocking.

Memory:

> HTTP/1.1 reuses the van, but packages in one queue can still delay each other.

## HTTP/2

```text
HTTP/1.1 semantics -> HTTP/2 binary framing -> usually TLS -> TCP -> IP
```

Important improvements:

- **Binary framing:** messages are split into compact frames.
- **Multiplexing:** many request/response streams share one TCP connection concurrently.
- **HPACK:** compresses repeated HTTP header fields.
- **Stream flow control:** prevents a fast sender from overwhelming a receiver.
- **Prioritization:** communicates which streams are more important, although it does not guarantee completion order.
- **Server Push:** the specification allowed servers to send a resource before a client requested it.

HTTP/2 keeps HTTP semantics. It changes how messages are framed and transferred.

### HTTP/2 limitation: TCP head-of-line blocking

All HTTP/2 streams share one reliable, ordered TCP byte stream:

```text
Stream A frames ----\
Stream B frames ----- TCP connection
Stream C frames ----/
```

If a TCP packet is lost, TCP must recover the missing bytes before delivering later bytes. This can temporarily delay every HTTP/2 stream on that connection, even when later bytes belong to another stream.

Memory:

> HTTP/2 creates many lanes, but they are painted on one TCP road. One missing road section can stop every lane.

### Server Push correction

The image correctly shows Server Push as an HTTP/2 feature, and HTTP/3 also defines push. In modern browsers, however, HTTP/2 Server Push was disabled because it was difficult to use efficiently. Prefer `103 Early Hints`, `preload` or normal browser discovery where appropriate.

## HTTP/3

```text
HTTP/1.1 semantics -> HTTP/3 framing -> QUIC + TLS 1.3 -> UDP -> IP
```

Important improvements:

- Uses QUIC rather than TCP.
- QUIC runs over UDP but adds reliability, ordering, congestion control and flow control itself.
- TLS 1.3 security is integrated into the QUIC handshake and is mandatory.
- Multiple QUIC streams are independently ordered.
- A lost packet usually blocks only the affected stream's missing data, not unrelated streams.
- QPACK compresses HTTP header fields without recreating HTTP/2's TCP-level blocking problem.
- QUIC connection IDs can allow a connection to survive some network-path changes, such as moving from Wi-Fi to cellular.
- A previously contacted server may support faster connection establishment, including carefully controlled 0-RTT data.

HTTP/3 does not make packet loss disappear. Congestion and lost data can still slow playback; it reduces unnecessary blocking between independent streams.

Memory:

> HTTP/3 gives streams more independent roads, with security built into the journey.

## Version comparison

| Feature | HTTP/1.0 | HTTP/1.1 | HTTP/2 | HTTP/3 |
| --- | --- | --- | --- | --- |
| HTTP semantics | HTTP semantics | Improved/common semantics | Same core semantics | Same core semantics |
| Wire format | Text | Text | Binary frames | Binary frames over QUIC |
| Transport | TCP | TCP | TCP | QUIC over UDP |
| Encryption | Optional via TLS | Optional via TLS | Technically optional, usually TLS on the web | Mandatory through QUIC/TLS 1.3 |
| Connection reuse | Not default | Yes | Yes | Yes |
| Multiplexing | No | No practical multiplexing | Yes | Yes |
| Header compression | No | No | HPACK | QPACK |
| Transport head-of-line effect | Per connection | Per connection | One TCP loss can delay all streams | Loss mainly delays the affected stream |
| Server Push | No | No | Defined, but retired in major browsers | Defined, rarely implemented in browsers |

## Terminology from the image

### IP — Internet Protocol

Provides addressing and routes packets between networks. IP is best effort: by itself it does not promise delivery, ordering or duplicate removal.

### TCP — Transmission Control Protocol

Provides a reliable, ordered byte stream. It retransmits lost data, manages congestion and prevents the receiver from being overwhelmed. Its strict ordering causes transport-level head-of-line blocking.

### UDP — User Datagram Protocol

Sends independent datagrams with very little built-in machinery. UDP itself does not guarantee delivery or order. HTTP/3 is reliable because QUIC implements the needed reliability above UDP.

### TLS — Transport Layer Security

Provides:

- **Confidentiality:** outsiders cannot read the traffic.
- **Integrity:** tampering can be detected.
- **Server authentication:** certificates help verify the server's identity.

TLS protects data while it travels over the network. It is not the same as DRM.

**HTTPS** means HTTP communicated over an authenticated, encrypted secure transport. It is not a separate set of methods or status codes: HTTPS can carry HTTP/1.1, HTTP/2 or HTTP/3 semantics.

### Handshake

A handshake is the setup conversation before normal data transfer:

- TCP establishes a connection and agrees on initial sequence information.
- TLS authenticates the server and establishes encryption keys.
- QUIC combines transport setup with its TLS 1.3 security handshake, reducing duplicated setup work.

### QUIC

A secure transport protocol built over UDP. It combines connection establishment, TLS 1.3, reliable delivery, independent streams, flow control and congestion control.

### Stream

In HTTP/2 or HTTP/3, a stream is a logical channel for one request/response exchange within a connection.

Do not confuse these meanings:

```text
HTTP stream  = a logical networking channel
Video stream = media played while bytes continue arriving
```

### Multiplexing

Interleaving multiple logical streams on one connection so requests do not have to wait for the previous response to finish.

### Flow control

Prevents a sender from sending more data than the receiver can currently accept. HTTP/2 and QUIC can control data at stream and connection levels.

### Congestion control

Prevents senders from overwhelming the network. This is different from flow control:

```text
Flow control       -> protect the receiving application/device
Congestion control -> protect the network path
```

### Prioritization

Lets a client communicate relative urgency or importance—for example, a video segment needed immediately is more urgent than future metadata. Priority is a scheduling hint, not a guaranteed delivery order.

### Server Push

Allows a server to send a response the client has not yet requested. It sounded useful, but could waste bandwidth when the resource was already cached or no longer needed. Major browsers retired it.

### Head-of-line blocking

One missing or slow item at the front prevents later work from progressing.

```text
HTTP/1.1 queue -> an earlier response delays later responses
HTTP/2/TCP     -> lost TCP bytes can delay all HTTP/2 streams
HTTP/3/QUIC    -> unrelated streams can usually continue
```

### ALPN — Application-Layer Protocol Negotiation

During secure connection setup, the client and server use ALPN to agree on a protocol such as HTTP/2. HTTP/3 can be advertised and then negotiated over QUIC. Application code usually does not manually choose every request's HTTP version.

## Netflix/media terminology

| Term | Meaning |
| --- | --- |
| Manifest | Playback map listing available video, audio, subtitles, codecs, bitrates and segment locations |
| Segment/chunk | Small independently requested piece of media |
| ABR | Adaptive Bitrate algorithm that chooses the quality of upcoming segments |
| Bitrate | Data consumed per second; higher often improves quality but needs more bandwidth |
| Resolution | Pixel dimensions such as 1920×1080; not the same as bitrate or visual quality |
| Codec | Algorithm that compresses/decompresses media, such as AV1, HEVC or H.264 |
| Container | Package holding encoded video/audio and metadata, such as an MP4-family container |
| Buffer | Temporarily downloaded media waiting to be played |
| Rebuffering | Playback pauses because the buffer becomes empty |
| Bandwidth | Amount of data a connection can transfer over time |
| Latency | Delay before data begins arriving or a request completes a round trip |
| CDN | Distributed servers that deliver content from locations close to users |
| Edge/OCA | A nearby Open Connect Appliance serving cached Netflix content |
| Origin | Authoritative upstream source from which CDN content is populated |
| Cache | Stored reusable content that avoids repeatedly fetching it from farther away |
| DRM | Rules and cryptography controlling who/device can play protected media |
| DRM licence | Time- and policy-limited permission plus keys needed to decrypt playback |
| Range request | HTTP request for selected bytes; useful for resume or seeking in compatible media layouts |

### TLS versus DRM

```text
TLS -> protects bytes while travelling between client and server
DRM -> controls whether downloaded/received media may be decrypted and played
```

A TLS connection ends when delivery finishes. DRM protection can continue to apply to bytes stored on the device.

## How HTTP helps Netflix-style playback

Illustrative requests might look like this:

```http
GET /playback/title-123/manifest HTTP/1.1
Authorization: Bearer <token>
```

```http
GET /media/title-123/video/segment-0042 HTTP/1.1
```

The same HTTP meaning can be encoded as HTTP/2 or HTTP/3 frames instead of literal HTTP/1.1 text.

Useful status codes include:

- `200 OK`: complete manifest or segment returned.
- `206 Partial Content`: requested byte range returned.
- `401 Unauthorized`: authentication is missing or invalid.
- `403 Forbidden`: identity is known but playback/download is not permitted.
- `404 Not Found`: requested resource is unavailable.
- `416 Range Not Satisfiable`: requested byte range is invalid.
- `429 Too Many Requests`: client is being rate-limited.
- `5xx`: server-side failure.

## What HTTP version does Netflix use?

Netflix officially describes Open Connect as delivering internet content over HTTP/HTTPS. The exact protocol negotiated for a particular API or media delivery depends on the client, server, network and deployment.

For system-design interviews, say:

> The player retrieves manifests and encrypted media segments over HTTPS from a nearby CDN. The connection can use a negotiated modern HTTP version, while adaptive bitrate and DRM operate at the application/media layer above it.

Do not say HTTP/3 automatically gives higher video resolution. HTTP improves delivery behavior; the ABR algorithm chooses video quality using bandwidth, buffer, device, codec and other constraints.

## Final memory map

```text
Netflix experience
├── Streaming: fetch a few segments -> buffer -> play -> discard
└── Download: fetch media -> persist encrypted bytes -> play later

Network layers
├── HTTP: request/response meaning
├── TLS: privacy, integrity and server identity
├── TCP: reliable ordered transport for HTTP/1.1 and HTTP/2
├── QUIC: secure multi-stream transport for HTTP/3
├── UDP: datagrams underneath QUIC
└── IP: addressing and routing

Media layer
├── Manifest: available choices
├── ABR: choose next quality
├── Buffer: protect playback from short network changes
└── DRM: authorize and decrypt protected content
```

## Quick interview answer

> HTTP versions keep the same core semantics—methods, status codes and headers—but improve framing and transport. HTTP/1.1 reuses TCP connections, HTTP/2 multiplexes binary streams over one TCP connection, and HTTP/3 maps HTTP onto independent QUIC streams over UDP with mandatory TLS 1.3. A Netflix-style player uses HTTPS to retrieve a manifest and encrypted media segments from a nearby CDN, adapts segment quality using ABR, buffers streaming data temporarily, and stores encrypted data plus an offline DRM licence for downloads.

## References

- [Netflix Open Connect](https://openconnect.netflix.com/)
- [Netflix Open Connect overview](https://openconnect.netflix.com/Open-Connect-Overview.pdf)
- [Netflix: downloaded title expiration](https://help.netflix.com/en/node/54865)
- [Netflix: why a title might not be downloadable](https://help.netflix.com/en/node/54870)
- [RFC 9110: HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110.html)
- [RFC 9112: HTTP/1.1](https://www.rfc-editor.org/rfc/rfc9112.html)
- [RFC 9113: HTTP/2](https://www.rfc-editor.org/rfc/rfc9113.html)
- [RFC 9114: HTTP/3](https://www.rfc-editor.org/rfc/rfc9114.html)
- [RFC 9000: QUIC](https://www.rfc-editor.org/rfc/rfc9000.html)
- [Chrome: removing HTTP/2 Server Push](https://developer.chrome.com/blog/removing-push)
