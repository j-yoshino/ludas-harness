<!-- source: rules/go/patterns.md · source-sha256: df527378246814d54e1126d5ea9698c3a5baaa527758ed48212d162567ba73bd -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.go`、`**/go.mod`、`**/go.sum`

# Go パターン

> このファイルは [common/patterns.md](../common/patterns.md) を Go 固有の内容で拡張する。

## Functional Options

```go
type Option func(*Server)

func WithPort(port int) Option {
    return func(s *Server) { s.port = port }
}

func NewServer(opts ...Option) *Server {
    s := &Server{port: 8080}
    for _, opt := range opts {
        opt(s)
    }
    return s
}
```

## 小さなインターフェース

インターフェースは、実装する場所ではなく使う場所で定義する。

## 依存性注入

コンストラクタ関数で依存を注入する。

```go
func NewUserService(repo UserRepository, logger Logger) *UserService {
    return &UserService{repo: repo, logger: logger}
}
```
