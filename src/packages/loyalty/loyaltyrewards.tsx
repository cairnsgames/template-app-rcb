import { useTranslation } from 'react-i18next';
import { LoyaltyRewardsProps } from './loyalty.types';

const LoyaltyRewards = ({ data }: LoyaltyRewardsProps) => {
    const { t } = useTranslation();

    let redeemedCount = 0;
    let notRedeemedCount = 0;
    
    // Iterate through the rewards and count based on date_redeemed
    data.forEach(reward => {
        if (reward.date_redeemed) {
            redeemedCount++;
        } else {
            notRedeemedCount++;
        }
    });
    return (
        <div>
            <p>{t('loyalty.unclaimedRewards')}: {notRedeemedCount}</p>
            <p>{t('loyalty.redeemedRewardsCount')}: {redeemedCount}</p>
        </div>
    );
}

export default LoyaltyRewards;