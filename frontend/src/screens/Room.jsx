import React, { useEffect, useState, useCallback } from "react";
import { useSocket } from "../context/SocketProvider";
import peer from "../service/Peer";

const Room = () => {
  const socket = useSocket();
  const [remoteSocketId, setRemoteSocketId] = useState(null);
  const [myStream, setMyStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);

  const handleUserJoined = useCallback(({ email, id }) => setRemoteSocketId(id), []);

  const handleCallUser = useCallback(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    setMyStream(stream);
    stream.getTracks().forEach(track => peer.addTrack(track, stream));
    const offer = await peer.getOffer();
    socket.emit("user:call", { to: remoteSocketId, offer });
  }, [remoteSocketId, socket]);

  const handleIncommingCall = useCallback(async ({ from, offer }) => {
    setRemoteSocketId(from);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    setMyStream(stream);
    stream.getTracks().forEach(track => peer.addTrack(track, stream));
    const ans = await peer.getAnswer(offer);
    socket.emit("call:accepted", { to: from, ans });
  }, [socket]);

  const handleCallAccepted = useCallback(async ({ ans }) => peer.setRemoteDescription(ans), []);
  const handleICECandidate = useCallback(c => remoteSocketId && socket.emit("peer:ice-candidate", { to: remoteSocketId, candidate: c }), [socket, remoteSocketId]);
  const handleReceiveICECandidate = useCallback(async c => peer.peer.addIceCandidate(c).catch(console.error), []);

  useEffect(() => {
    peer.onICECandidate(handleICECandidate);
    peer.onTrack(setRemoteStream);
    socket.on("user:joined", handleUserJoined);
    socket.on("incomming:call", handleIncommingCall);
    socket.on("call:accepted", handleCallAccepted);
    socket.on("peer:ice-candidate", handleReceiveICECandidate);

    return () => {
      socket.off("user:joined", handleUserJoined);
      socket.off("incomming:call", handleIncommingCall);
      socket.off("call:accepted", handleCallAccepted);
      socket.off("peer:ice-candidate", handleReceiveICECandidate);
    };
  }, [socket, handleUserJoined, handleIncommingCall, handleCallAccepted, handleICECandidate, handleReceiveICECandidate]);

  return (
    <div>
      <h1>Room Page</h1>
      <h3>{remoteSocketId ? "Connected" : "Waiting for someone..."}</h3>
      <div style={{ display: "flex", gap: "10px" }}>
        {myStream && (
          <div>
            <h4>My Stream</h4>
            <video
              playsInline
              muted
              ref={v => { if (v) v.srcObject = myStream; }}
              autoPlay
              style={{ width: "300px", height: "200px" }}
            />
          </div>
        )}
        {remoteStream && (
          <div>
            <h4>Remote Stream</h4>
            <video
              playsInline
              ref={v => { if (v) v.srcObject = remoteStream; }}
              autoPlay
              style={{ width: "300px", height: "200px" }}
            />
          </div>
        )}
      </div>
      {remoteSocketId && <button onClick={handleCallUser}>Call</button>}
    </div>
  );
};

export default Room;
