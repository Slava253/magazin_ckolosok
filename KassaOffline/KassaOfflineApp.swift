import SwiftUI
import WebKit
import AVFoundation
import AudioToolbox

@main
struct KassaOfflineApp: App {
    var body: some Scene { WindowGroup { ContentView() } }
}

struct ContentView: View {
    @State private var showScanner = false
    @State private var torchOn = false
    @State private var webView: WKWebView?

    var body: some View {
        WebContainer(showScanner: $showScanner, webView: $webView)
            .ignoresSafeArea()
            .sheet(isPresented: $showScanner) {
                NativeBarcodeScanner(torchOn: $torchOn) { code in
                    showScanner = false
                    let escaped = code.replacingOccurrences(of: "\\", with: "\\\\").replacingOccurrences(of: "'", with: "\\'")
                    webView?.evaluateJavaScript("window.onNativeBarcodeScanned('\\(escaped)');")
                }
                .ignoresSafeArea()
            }
    }
}

struct WebContainer: UIViewRepresentable {
    @Binding var showScanner: Bool
    @Binding var webView: WKWebView?

    func makeCoordinator() -> Coordinator { Coordinator(self) }
    func makeUIView(context: Context) -> WKWebView {
        let controller = WKUserContentController()
        controller.add(context.coordinator, name: "nativeScanner")
        let config = WKWebViewConfiguration(); config.userContentController = controller
        let view = WKWebView(frame: .zero, configuration: config)
        view.isOpaque = false; view.backgroundColor = UIColor(red: 15/255, green: 26/255, blue: 36/255, alpha: 1)
        view.scrollView.contentInsetAdjustmentBehavior = .never
        if let url = Bundle.main.url(forResource: "index", withExtension: "html") {
            view.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        DispatchQueue.main.async { webView = view }
        return view
    }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
    final class Coordinator: NSObject, WKScriptMessageHandler {
        var parent: WebContainer
        init(_ parent: WebContainer) { self.parent = parent }
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
            if message.name == "nativeScanner" { DispatchQueue.main.async { self.parent.showScanner = true } }
        }
    }
}

struct NativeBarcodeScanner: UIViewControllerRepresentable {
    @Binding var torchOn: Bool
    var onCode: (String) -> Void
    func makeUIViewController(context: Context) -> ScannerViewController {
        let vc = ScannerViewController(); vc.onCode = onCode; return vc
    }
    func updateUIViewController(_ vc: ScannerViewController, context: Context) {}
}

final class ScannerViewController: UIViewController, AVCaptureMetadataOutputObjectsDelegate {
    var onCode: ((String) -> Void)?
    private let session = AVCaptureSession()
    private var preview: AVCaptureVideoPreviewLayer!
    private var delivered = false
    override func viewDidLoad() {
        super.viewDidLoad(); view.backgroundColor = .black
        guard let camera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
              let input = try? AVCaptureDeviceInput(device: camera), session.canAddInput(input) else { showError(); return }
        session.addInput(input)
        let output = AVCaptureMetadataOutput()
        guard session.canAddOutput(output) else { showError(); return }
        session.addOutput(output); output.setMetadataObjectsDelegate(self, queue: .main)
        let supportedTypes: [AVMetadataObject.ObjectType] = [.ean8, .ean13, .upce, .code128, .code39, .code93, .qr, .pdf417, .aztec, .dataMatrix, .itf14]
        output.metadataObjectTypes = supportedTypes.filter { output.availableMetadataObjectTypes.contains($0) }
        preview = AVCaptureVideoPreviewLayer(session: session); preview.videoGravity = .resizeAspectFill
        preview.frame = view.bounds; view.layer.addSublayer(preview)
        let label = UILabel(); label.text = "Наведите камеру на штрихкод"; label.textColor = .white; label.textAlignment = .center
        label.backgroundColor = UIColor.black.withAlphaComponent(0.55); label.frame = CGRect(x: 15, y: 70, width: view.bounds.width - 30, height: 48); label.autoresizingMask = [.flexibleWidth, .flexibleBottomMargin]; view.addSubview(label)
        let torch = UIButton(type: .system); torch.setTitle("🔦 Фонарик", for: .normal); torch.tintColor = .white; torch.backgroundColor = UIColor.black.withAlphaComponent(0.65); torch.layer.cornerRadius = 12
        torch.frame = CGRect(x: 145, y: view.bounds.height - 85, width: 125, height: 48); torch.autoresizingMask = [.flexibleTopMargin, .flexibleRightMargin]; torch.addTarget(self, action: #selector(toggleTorch), for: .touchUpInside); view.addSubview(torch)
        let close = UIButton(type: .system); close.setTitle("Закрыть", for: .normal); close.tintColor = .white; close.backgroundColor = UIColor.black.withAlphaComponent(0.65); close.layer.cornerRadius = 12
        close.frame = CGRect(x: 20, y: view.bounds.height - 85, width: 110, height: 48); close.autoresizingMask = [.flexibleTopMargin, .flexibleRightMargin]; close.addTarget(self, action: #selector(closeScanner), for: .touchUpInside); view.addSubview(close)
        session.startRunning()
    }
    override func viewDidLayoutSubviews() { super.viewDidLayoutSubviews(); preview?.frame = view.bounds }
    func metadataOutput(_ output: AVCaptureMetadataOutput, didOutput metadataObjects: [AVMetadataObject], from connection: AVCaptureConnection) {
        guard !delivered, let object = metadataObjects.first as? AVMetadataMachineReadableCodeObject, let value = object.stringValue else { return }
        delivered = true; AudioServicesPlaySystemSound(SystemSoundID(1057)); session.stopRunning(); onCode?(value)
    }
    @objc private func toggleTorch() {
        guard let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back), device.hasTorch else { return }
        do {
            try device.lockForConfiguration()
            device.torchMode = device.torchMode == .on ? .off : .on
            device.unlockForConfiguration()
        } catch { }
    }
    @objc private func closeScanner() {
        if let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back), device.hasTorch, device.isTorchActive {
            try? device.lockForConfiguration(); device.torchMode = .off; device.unlockForConfiguration()
        }
        session.stopRunning(); dismiss(animated: true)
    }
    private func showError() { let label = UILabel(); label.text = "Не удалось запустить камеру"; label.textColor = .white; label.textAlignment = .center; label.frame = view.bounds; view.addSubview(label) }
    deinit { if session.isRunning { session.stopRunning() } }
}
