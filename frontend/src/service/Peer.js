class PeerService {
  constructor() {
    if (!this.peer) {
      this.peer = new RTCPeerConnection({
        iceServers: [
          {
            urls: [
              "stun:stun.l.google.com:19302",
              "stun:global.stun.twilio.com:3478",
            ],
          },
        ],
      });
    }
  }

  async getOffer() {
    const offer = await this.peer.createOffer();
    await this.peer.setLocalDescription(offer);
    return offer;
  }

  async getAnswer(offer) {
    await this.peer.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await this.peer.createAnswer();
    await this.peer.setLocalDescription(answer);
    return answer;
  }

  async setRemoteDescription(ans) {
    await this.peer.setRemoteDescription(new RTCSessionDescription(ans));
  }

  addTrack(track, stream) {
    this.peer.addTrack(track, stream);
  }

  onTrack(callback) {
    this.peer.ontrack = (event) => {
      const [stream] = event.streams;
      callback(stream);
    };
  }

  onICECandidate(callback) {
    this.peer.onicecandidate = (event) => {
      if (event.candidate) {
        callback(event.candidate);
      }
    };
  }
}

export default new PeerService();
