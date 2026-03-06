// 创建脚本 scripts/fetch-prices.js
const { ethers } = require("hardhat");
const { fetchUpdateData } = require("../utils/getPythUpdateData");

async function main() {
  // 连接聚合器合约
  const aggregator = await ethers.getContractAt("PriceAggregator", "0x9F491D7e329BF6CfC2672F01dF9f856F45379034");
  
  // 要查询的股票列表
  const symbols = ["AAPL", "TSLA", "GOOGL", "MSFT", "AMZN", "NVDA"];
  
  // 获取预言机更新数据（Pyth/Redstone 数据）
  const updateData = await fetchUpdateData(symbols);
  
  // 计算更新费用
  const fee = await aggregator.getUpdateFee(updateData);
  console.log("更新费用:", ethers.formatEther(fee), "ETH");
  
  // 批量更新并获取价格（需支付费用）
  const [prices, timestamps] = await aggregator.updateAndGetPrices(
    symbols,
    updateData,
    { value: fee } // 支付 ETH 作为预言机费用
  );
  
  // 输出结果
  symbols.forEach((symbol, i) => {
    console.log(`${symbol}: ${ethers.formatEther(prices[i])} USD (更新时间: ${new Date(timestamps[i] * 1000).toLocaleString()})`);
  });
}

main().catch(console.error);