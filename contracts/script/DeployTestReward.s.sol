// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import {Script} from "forge-std/Script.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// Mintable 8-decimal ERC-20 used only as a reward-asset stand-in for end-to-end
/// staking tests on mainnet (stands in for wrapped ZEC until the real asset is chosen).
contract TestRewardToken is ERC20 {
    constructor() ERC20("Test Reward ZEC", "tZEC") {}

    function decimals() public pure override returns (uint8) {
        return 8;
    }

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }
}

contract DeployTestReward is Script {
    function run() external returns (TestRewardToken token) {
        vm.startBroadcast();
        token = new TestRewardToken();
        vm.stopBroadcast();
    }
}
