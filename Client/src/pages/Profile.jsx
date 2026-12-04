import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";

export default function Profile() {
  const { userId } = useParams();
  const [user, setUser] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  console.log(userId);
  return <div></div>;
}
