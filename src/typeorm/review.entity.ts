import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,

  JoinColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  BeforeInsert,
  BeforeUpdate,
} from 'typeorm';
import { Max, Min } from 'class-validator';
import { User } from './user.entity';

export enum ReviewHeading {
  Campaign_Expectations = 'Campaign_Expectations',
  Compensation = 'Compensation',
  Relationships = 'Relationships',
  Brand_Reputations = 'Brand_Reputations',
  Content_Quality = 'Content_Quality',
  Authenticity_and_Credibility = 'Authenticity_and_Credibility',
  Relationship_Potential = 'Relationship_Potential',
  Ethical_Standards = 'Ethical_Standards',
  General = 'General',
}

export const ReviewValueForInfluencer = {
  Content_Quality: 'Content_Quality',
  Authenticity_and_Credibility: 'Authenticity_and_Credibility',
  Relationship_Potential: 'Relationship_Potential',
  Ethical_Standards: 'Ethical_Standards',
};
export const ReviewValueForMarketer = {
  Campaign_Expectations: 'Campaign_Expectations',
  Compensation: 'Compensation',
  Relationships: 'Relationships',
  Brand_Reputations: 'Brand_Reputations',
};

const subHeadingValue = {
  Campaign_Expectations:
    'Objectives, Clear Guidelines, Innovative Campaign Strategies',
  Compensation:
    'Transparent Payment Terms, Fair Budget & Resources Allocations',
  Relationships: 'Scalability, Future Campaign Opportunities',
  Brand_Reputations:
    'Industry Recognition, Ethical Business Practice, Positive Experience',
  Content_Quality: 'Aesthetics, Creativity, Story Telling, Brand Image',
  Authenticity_and_Credibility:
    'Reputation, Perceived Trust Worthiness, Interactive Followers',
  Relationship_Potential: 'Scalability, Creative Ideation, Professionalism',
  Ethical_Standards: 'Temptations towards wrong means, Content Boosting',
};

@Entity()
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: ReviewHeading, default: ReviewHeading.General })
  heading: ReviewHeading;

  @Column({ length: 128 })
  sub_heading: string;

  @Column({ length: 512, nullable: true })
  review_message: string;

  @Column({ type: 'int', default: 1 })
  @Min(1)
  @Max(5)
  rating: number;

  @ManyToOne(() => User, (user) => user.reviews)
  @JoinColumn()
  reviewed_by: User;

  @ManyToOne(() => User, (user) => user.reviewers)
  @JoinColumn()
  reviewed_to: User;

  @BeforeInsert()
  @BeforeUpdate()
  setSubHeading() {
    this.sub_heading = subHeadingValue[this.heading];
  }
  @CreateDateColumn({ type: 'timestamp' })
  created_at: Date;

  @UpdateDateColumn({ type: 'datetime' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamp', nullable: true })
  delete_at: Date;
}
