package com.yash.futureyou.di

import android.content.Context
import androidx.room.Room
import com.yash.futureyou.data.local.FutureYouDatabase
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object DatabaseModule {

    @Provides
    @Singleton
    fun provideDatabase(@dagger.hilt.android.qualifiers.ApplicationContext context: Context): FutureYouDatabase {
        return Room.databaseBuilder(
            context,
            FutureYouDatabase::class.java,
            "futureyou.db"
        ).fallbackToDestructiveMigration().build()
    }
}