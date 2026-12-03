
module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const {
      customer_name,
      phone,
      address,
      items,
      total_amount
    } = req.body || {};

    if (
      !customer_name ||
      !phone ||
      !address ||
      !Array.isArray(items) ||
      items.length === 0 ||
      !Number.isFinite(Number(total_amount)) ||
      Number(total_amount) <= 0
    ) {
      return res.status(400).json({
        error: "Invalid order information"
      });
    }

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;

    if (!url || !key) {
      return res.status(500).json({
        error: "Server configuration missing"
      });
    }

    const response = await fetch(
      `${url}/rest/v1/orders`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": key,
          "Authorization": `Bearer ${key}`,
          "Prefer": "return=representation"
        },
        body: JSON.stringify({
          customer_name,
          phone,
          address,
          items,
          total_amount: Number(total_amount),
          payment_method: "COD",
          status: "pending"
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return res.status(400).json({
        error: "Order could not be saved",
        details: result.message || result
      });
    }

    return res.status(201).json({
      success: true,
      order: result[0]
    });

  } catch (error) {
    return res.status(500).json({
      error: "Server error"
    });
  }
};
