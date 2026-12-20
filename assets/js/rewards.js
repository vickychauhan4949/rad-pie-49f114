
document.addEventListener("DOMContentLoaded", () => {

  // Real points will be loaded from Supabase later.
  // Do not create or award points in browser storage.

  const totalPoints = document.getElementById("totalPoints");
  const rewardCount = document.getElementById("rewardCount");
  const historyList = document.getElementById("historyList");

  totalPoints.textContent = "0";
  rewardCount.textContent = "0";

  historyList.innerHTML = `
    <tr>
      <td colspan="4" style="text-align:center;color:#9aabc5">
        No verified points transactions yet.
      </td>
    </tr>
  `;

});
